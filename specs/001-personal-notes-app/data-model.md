# Data Model: quick-note Personal Notes

**Feature**: `001-personal-notes-app`

**Date**: 2026-11-29

**Sources**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md)

## Overview

The application stores one user's notes and labels as a single versioned document. The document is
serialized to JSON and persisted in browser storage. The in-memory view and UI state are separate
from the persisted document and are never written to storage. The export document is a read-only
projection of the persisted document with a format marker and timestamp.

## Entity Relationships

```text
Label 1 ──── * Note        (a note references zero or more labels by ID)
PersistedState 1 ──── * Note
PersistedState 1 ──── * Label
Session 1 ──── 1 User      (seeded demo user)
```

Deleting a label removes its ID from every note but never deletes a note. Deleting a note never
deletes a label.

## Entities

### Note

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `id` | string | yes | Non-empty, unique within the document; UUID v4 or fallback identifier. |
| `title` | string | yes | 0–200 characters after trimming; may be empty only when content is non-empty. |
| `content` | string | yes | 0–20,000 characters; plain text; line breaks preserved. |
| `color` | string | yes | One of `default`, `red`, `orange`, `yellow`, `green`, `teal`, `blue`, `purple`, `pink`, `gray`. Invalid values normalize to `default`. |
| `pinned` | boolean | yes | Default `false`; must be `false` when archived or trashed. |
| `archived` | boolean | yes | Default `false`; may be `true` while trashed to preserve the restore destination. |
| `trashed` | boolean | yes | Default `false`; when `true`, the note is read-only. |
| `labelIds` | string[] | yes | Unique; each ID must reference an existing label; orphans are dropped on load. |
| `createdAt` | string | yes | ISO 8601 UTC timestamp; must be valid. |
| `updatedAt` | string | yes | ISO 8601 UTC timestamp; must be valid and at or after `createdAt`. |

A note with both `title` and `content` empty is invalid for creation and update. A note loaded from
storage in that state is retained, rendered as "Untitled note", and cannot be saved until content is
added; this avoids silent data loss.

### Label

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `id` | string | yes | Non-empty, unique within the document. |
| `name` | string | yes | 1–50 characters after trimming; unique ignoring case and surrounding whitespace. |
| `createdAt` | string | yes | ISO 8601 UTC timestamp; must be valid. |

A label name is displayed with its stored casing. Duplicate names are rejected on create and
rename; on load, duplicates are merged into the first label and note assignments are remapped.

### PersistedState

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `schemaVersion` | integer | yes | Currently `1`; newer versions fail safely; older versions migrate. |
| `notes` | Note[] | yes | Unique IDs; all invariants apply. |
| `labels` | Label[] | yes | Unique IDs and unique case-insensitive names. |

### Session

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `authenticated` | boolean | yes | Must be exactly `true` to unlock the app. |
| `establishedAt` | string | yes | ISO 8601 UTC timestamp; informational only. |

The session is stored separately from note data and is never included in exports.

### ExportDocument

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `format` | string | yes | Literal `quick-note-backup`. |
| `schemaVersion` | integer | yes | The schema version of the exported data. |
| `exportedAt` | string | yes | ISO 8601 UTC timestamp of the export. |
| `notes` | Note[] | yes | Every note in every state, including archived and trashed. |
| `labels` | Label[] | yes | Every label. |

### ViewState (in memory only)

| Field | Type | Constraints |
|-------|------|-------------|
| `name` | `main` \| `label` \| `archive` \| `trash` | Current scope. |
| `labelId` | string \| null | Required when `name` is `label`. |
| `query` | string | Search text; trimmed for matching; cleared on navigation. |
| `colorFilter` | palette color \| null | Single-select; cleared on navigation. |

Search results are a mode within the current scope, not a separate persisted view. Reloading always
returns to `main` with an empty query and no color filter.

### UiState (in memory only)

| Field | Type | Constraints |
|-------|------|-------------|
| `composerOpen` | boolean | Main view only. |
| `editingNoteId` | string \| null | At most one inline editor. |
| `dialog` | object \| null | Confirmation or label-manager dialog. |
| `status` | string | Current polite status message. |
| `error` | object \| null | Current actionable error. |

## Validation Rules

### Note creation and update

1. Trim `title`; preserve `content` line breaks. Validation uses the trimmed forms.
2. Reject when both trimmed title and trimmed content are empty.
3. Reject titles longer than 200 characters and content longer than 20,000 characters.
4. Normalize an unknown color to `default`; reject only if the caller supplied a non-string.
5. Deduplicate `labelIds`; drop IDs that do not exist in the current label set. New notes default to
   no labels; any labels selected in the composer are validated and applied.
6. Set `createdAt` from the injected clock on create; set `updatedAt` from the injected clock on
   every successful mutation.
7. Enforce the state invariants below before persisting.

### Label creation and rename

1. Trim the name; reject empty or whitespace-only names.
2. Reject names longer than 50 characters.
3. Reject names equal to another label's name after trimming and case folding.
4. Preserve the original casing of the accepted name.
5. On rename, update the label record only; notes reference the ID and need no rewrite. Note
   modified times are unchanged, so label renames do not reorder notes.

### Document load

1. Parse JSON; on failure, raise a corruption error and do not overwrite storage.
2. Reject `schemaVersion` newer than the supported version with a safe message.
3. Migrate older versions through ordered, idempotent steps.
4. Normalize every note and label; record counts of repairs for the recovery notice.
5. Drop orphan `labelIds`, merge duplicate labels, regenerate duplicate note IDs, coerce invalid
   booleans to `false`, and reset invalid timestamps to a safe value.
6. Enforce invariants: `trashed` implies `!pinned`; `pinned` implies `!archived && !trashed`;
   `archived && trashed` remains valid as the restore origin.
7. If no document exists, create an empty state with `schemaVersion: 1`.

## State Invariants

1. `trashed = true` implies `pinned = false`.
2. `pinned = true` implies `archived = false` and `trashed = false`.
3. `archived = true` with `trashed = true` is valid and records the restore destination.
4. Label assignments and content survive every transition except permanent deletion.
5. Trashed notes are read-only; editing requires restoring first.
6. A note cannot be pinned while archived or trashed, and cannot be archived while trashed.

## State Transitions

| From | Action | To | Side effects |
|------|--------|----|--------------|
| (none) | Create | Active | Defaults: unpinned, untrashed, no labels, default color; timestamps set. |
| Active | Pin | Pinned | `pinned = true`; `updatedAt` updated. |
| Pinned | Unpin | Active | `pinned = false`; `updatedAt` updated. |
| Active or Pinned | Archive | Archived | `archived = true`; `pinned = false`; `updatedAt` updated. |
| Archived | Unarchive | Active | `archived = false`; `pinned = false`; `updatedAt` updated. |
| Active or Pinned | Move to trash | Trashed (`archived = false`) | `trashed = true`; `pinned = false`; `archived = false`; `updatedAt` updated. |
| Archived | Move to trash | Trashed (`archived = true`) | `trashed = true`; `pinned = false`; `archived` preserved; `updatedAt` updated. |
| Trashed (`archived = false`) | Restore | Active | `trashed = false`; `pinned = false`; `updatedAt` updated. |
| Trashed (`archived = true`) | Restore | Archived | `trashed = false`; `pinned = false`; `updatedAt` updated. |
| Trashed | Delete forever | Deleted | Record removed permanently. |
| Trashed (any) | Empty trash | Deleted | All trashed records removed permanently. |
| Active, Pinned, or Archived | Edit fields | Unchanged state | `updatedAt` updated; archived notes remain archived. |

No other transitions are permitted. In particular, a trashed note cannot be pinned or archived
directly, and an archived note cannot be pinned without first being unarchived.

## Visibility and Ordering

| View | Inclusion rule | Sections | Ordering |
|------|----------------|----------|----------|
| Main | `!trashed && !archived` | Pinned (`pinned`), Others (`!pinned`) | Pinned first; `updatedAt` descending; `id` ascending. |
| Label | Main rule plus the label ID | Pinned, Others | Same as Main. |
| Archive | `!trashed && archived` | Single list | `updatedAt` descending; `id` ascending. |
| Trash | `trashed` | Single list | `updatedAt` descending; `id` ascending. |
| Search | Current scope plus query and color filter | Inherits scope sections | Inherits scope ordering. |

## Search and Filter Composition

1. Start with the scope set: active, archived, trashed, or active plus a label.
2. Apply the color filter when one is selected.
3. Apply the trimmed query when non-empty, matching title or content with case-insensitive
   substring comparison.
4. Partition by pinned status where the view defines a Pinned section.
5. Sort each section by `updatedAt` descending, then `id` ascending.

Navigation clears `query` and `colorFilter`. Clearing search removes only the query condition.

## Storage Thresholds and Migration

- **Local backend**: `localStorage` key `quicknote.data.v1`.
- **IndexedDB backend**: database `quicknote`, version 1, object store `state`, key `app`.
- **Backend marker**: `localStorage` key `quicknote.backend.v1` with value `local` or `idb`.
- **Escalation trigger**: note count ≥ 500 or serialized payload ≥ 1,000,000 UTF-8 bytes.
- **Migration**: write to IndexedDB, read back, compare the raw payload, set the marker, remove the
  local copy. On failure, retain the local copy and report an error.
- **Downgrade**: never. Once on IndexedDB, the app stays there.
- **Session**: always `localStorage` key `quicknote.session.v1`.

## Identifier and Timestamp Rules

- IDs are generated with `crypto.randomUUID()` when available, otherwise `crypto.getRandomValues()`
  hex, otherwise a timestamp-plus-random fallback. IDs are injected in tests.
- Timestamps are UTC ISO 8601 strings produced by an injected clock. Ordering compares the stored
  string lexicographically, which is valid for fixed-width ISO 8601 UTC values.
- `updatedAt` is set on create, edit, color change, label assignment, pin/unpin, archive/unarchive,
  trash/restore, and label rename does not touch notes.
- Equal timestamps are broken by `id` ascending for deterministic output.

## Normalization and Recovery

- **Invalid JSON**: show the recovery panel; do not overwrite. Offer Retry and Reset local data.
- **Newer schema**: show a safe incompatibility message; do not downgrade or overwrite.
- **Invalid fields**: coerce to safe defaults and report a repair count.
- **Orphan label references**: remove from notes and report.
- **Duplicate note IDs**: keep the first, assign a fresh ID to later duplicates.
- **Duplicate label names**: keep the first label, remap assignments, drop duplicates.
- **Invalid state combination**: normalize to the nearest valid state and report.
- **Empty note**: retain and render as "Untitled note"; refuse to save until content is added.

## Test Seams

- Pure note functions: create, update, pin, unpin, archive, unarchive, trash, restore, delete,
  normalize, sort, partition, display name.
- Pure label functions: validate, create, rename, delete, assign, unassign, labels for a note.
- Pure search functions: normalize query, match, scope filter, color filter, compose, sort.
- Pure state functions: empty state, serialize, deserialize, migrate, normalize, escalation check.
- Store factory with fake storage, fixed clock, and deterministic ID factory.
- Auth validation with a fake session storage.
- Export builder with fixed clock.
