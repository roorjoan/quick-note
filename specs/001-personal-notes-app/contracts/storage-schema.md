# Storage Schema Contract: quick-note Personal Notes

**Feature**: `001-personal-notes-app`

**Date**: 2026-11-29

**Scope**: This contract defines every persisted key, the serialized document, the session record,
the export document, migration rules, quota behavior, and corruption recovery. The canonical field
semantics live in [data-model.md](../data-model.md); this file fixes the storage representation.

## Storage Keys

| Key | Backend | Value | Purpose |
|-----|---------|-------|---------|
| `quicknote.data.v1` | `localStorage` | JSON string | Note and label document while below the escalation threshold. |
| `quicknote.backend.v1` | `localStorage` | `"local"` or `"idb"` | Records which backend owns the note document. |
| `quicknote.session.v1` | `localStorage` | JSON string | Demo authentication session. |

IndexedDB database `quicknote`, version 1, contains object store `state` with key `app`. Its value
is the same serialized document as `quicknote.data.v1`.

No note content is stored in cookies, URLs, `sessionStorage`, or any network-accessible location.

## Serialized Document

```json
{
  "schemaVersion": 1,
  "notes": [
    {
      "id": "0f8fad5b-d9cb-469f-a165-70867728950e",
      "title": "Groceries",
      "content": "Milk, eggs, bread",
      "color": "default",
      "pinned": false,
      "archived": false,
      "trashed": false,
      "labelIds": ["3d2f1c4a-..."],
      "createdAt": "2026-11-29T09:00:00.000Z",
      "updatedAt": "2026-11-29T09:05:00.000Z"
    }
  ],
  "labels": [
    {
      "id": "3d2f1c4a-...",
      "name": "Errands",
      "createdAt": "2026-11-29T08:55:00.000Z"
    }
  ]
}
```

### Field rules

- `schemaVersion` is an integer. The current version is `1`.
- `notes` and `labels` are always arrays, even when empty.
- Note and label fields follow the types and constraints in
  [data-model.md](../data-model.md#entities).
- `labelIds` contains unique strings that reference existing label IDs.
- Timestamps are ISO 8601 UTC strings.
- The document contains no session, UI, filter, or search state.

## Session Record

```json
{
  "authenticated": true,
  "establishedAt": "2026-11-29T09:00:00.000Z"
}
```

- Stored only under `quicknote.session.v1`.
- `authenticated` must be exactly `true` to unlock the app.
- `establishedAt` is informational; there is no expiry.
- Logout removes the key. Clearing it externally forces the login view on the next load.
- A malformed session record is treated as unauthenticated and may be removed.
- The session record is never included in the note document or export.

## Export Document

```json
{
  "format": "quick-note-backup",
  "schemaVersion": 1,
  "exportedAt": "2026-11-29T10:00:00.000Z",
  "notes": [],
  "labels": []
}
```

- `format` is the literal `quick-note-backup`.
- `exportedAt` is the injected clock value at export time.
- `notes` includes every note in every state: active, pinned, archived, and trashed.
- `labels` includes every label.
- The session is excluded.
- The download filename is `quick-note-backup-YYYY-MM-DD.json`.
- Export is a local `Blob` download; no request is made.
- Import is out of scope for this release. When added, it must accept plain JSON or Markdown per the
  constitution.

## Backend Selection

| Condition | Backend |
|-----------|---------|
| No document exists | `localStorage` |
| Marker is `local` or absent, note count < 500, and UTF-8 size < 1,000,000 bytes | `localStorage` |
| Marker is `local` or absent, note count ≥ 500 or UTF-8 size ≥ 1,000,000 bytes, IndexedDB available | Migrate to `IndexedDB` |
| Marker is `local` or absent, escalation required, IndexedDB unavailable | Blocking storage error with export/delete guidance; keep the local data intact |
| Marker is `idb` | `IndexedDB`, regardless of current size; if unavailable, blocking storage error; never downgrade to `localStorage` |

UTF-8 size is measured on the serialized JSON with `TextEncoder` or an equivalent byte count. The
note count is `state.notes.length`. The two conditions are evaluated after every successful
mutation and on load.

## Save Protocol

1. Compute the next state in the store.
2. Serialize it with `JSON.stringify`.
3. If the current backend is local and escalation is required, run the migration protocol.
4. Write the serialized string to the selected backend.
5. Confirm the write succeeded (the adapter resolves only after the transaction commits or
   `setItem` returns).
6. Commit the state in memory and notify subscribers.
7. On failure, leave the previous state intact and surface a typed error.

Writes are serialized by the store's action queue. The storage facade does not queue writes itself;
callers must not issue overlapping saves for different states.

## Migration Protocol

Local → IndexedDB:

1. Open database `quicknote` at version 1 and create the `state` store if needed.
2. Put the serialized document at key `app`.
3. Read the value back and compare it to the source string.
4. Set `quicknote.backend.v1` to `"idb"`.
5. Remove `quicknote.data.v1`.
6. If any step fails, keep `quicknote.data.v1`, leave the marker as `"local"` or absent, and remove
   the incomplete IndexedDB value when possible. Raise `MigrationError`.

The migration is one-way. The app never moves data from IndexedDB back to `localStorage`.

Schema migration:

- Version `1` is the initial schema.
- Future versions add ordered migration functions `migrateV1ToV2`, and so on.
- A document with a version newer than the app supports raises `UnsupportedSchemaError` and is not
  overwritten.
- A missing `schemaVersion` is treated as version `0` and normalized to version `1`.

## Quota and Availability

- `setItem` and IndexedDB transaction failures are mapped to `QuotaError` when the browser reports a
  quota condition, and to `StorageUnavailableError` otherwise.
- The UI preserves the editor or composer draft and shows: "Storage is full. Export your notes, then
  delete some or empty the trash." A retry is offered.
- A session-write failure at login shows: "Unable to start a session. Free browser storage and try
  again."
- If browser storage is entirely unavailable, the app shows a blocking explanation and does not
  pretend to save.
- The app never truncates or partially writes a note. `localStorage.setItem` is atomic; IndexedDB
  writes occur in a transaction that either commits or aborts.

## Corruption and Recovery

- Invalid JSON raises `CorruptDataError`; the raw value is left untouched.
- The recovery panel offers Retry and Reset local data. Reset requires confirmation and clears the
  data key, the IndexedDB value, and the backend marker. It does not clear the session unless the
  user logs out.
- Normalization repairs are reported as a count: invalid colors, orphan label IDs, duplicate IDs,
  duplicate label names, invalid timestamps, and invalid state combinations.
- A note with both title and content empty is retained and shown as "Untitled note"; it cannot be
  saved until content is added.
- A document with a newer schema is not downgraded or overwritten.

## Concurrency

- The app does not listen for `storage` events and does not perform live cross-tab synchronization.
- The last write wins. Another tab sees the change after reload or a view refresh.
- The store's action queue prevents overlapping writes within one tab.
- No locks, `BroadcastChannel`, or service worker are used.

## Size and Performance Notes

- The whole document is serialized on each save. At the escalation threshold the payload is about
  1 MB; IndexedDB handles this comfortably.
- `localStorage` is used only while the payload is below 1 MB and the note count below 500, so a
  single write remains within the browser's typical 5 MB quota.
- The document is not compressed or encrypted. Compression would add a dependency or complexity;
  encryption would imply a security guarantee the demo does not provide.

## Test Seams

- `createEmptyState()`
- `serializeState(state)`
- `deserializeState(json)`
- `normalizeState(state)`
- `migrateState(state)`
- `shouldEscalate(state)`
- `buildExportDocument(state, now)`
- Storage facade with fake local and IndexedDB adapters for migration and quota tests.
