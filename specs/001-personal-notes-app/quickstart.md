# Quickstart: quick-note Personal Notes

**Feature**: `001-personal-notes-app`

**Date**: 2026-11-29

**Purpose**: Run the static app, execute the framework-free checks, and validate every user story
manually. This guide is also the definition-of-done checklist for the implementation.

## Prerequisites

- A current or previous major version of Chrome, Firefox, Safari, or Edge; iOS Safari 16+.
- Python 3.9+ for the static server (Python 3.13 is available in this workspace), or any static
  file server that maps `.mjs` to `text/javascript`.
- Node.js 20+ for the Node test runner (Node 24 is available in this workspace).
- No package installation, build step, bundler, or network access is required.

The app uses native ES modules, so it must be served over HTTP. Opening `index.html` with `file://`
will fail because browsers block module loading from the filesystem.

## Run the App

From the repository root:

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Open <http://127.0.0.1:8080/>.

Verify that the module MIME type is correct:

```bash
curl -sI http://127.0.0.1:8080/js/app.mjs | grep -i content-type
# Expected: Content-Type: text/javascript
```

If another process uses port 8080, choose another port and update the URL.

### First run

1. The login view appears. Confirm that no note content, navigation, counts, or label names are
   visible.
2. Sign in with `admin` / `Admin.123`.
3. Create a note from the composer.
4. Reload. The note is still present and the app opens Main with no search or color filter.
5. Sign out. The login view returns; sign in again and confirm the note is still present.

## Automated Checks

### Domain, store, auth, and export suites

```bash
node tests/run.mjs
```

Expected: a summary with `0 failed` and exit code `0`. The suites use only Node built-ins and do not
require a DOM or a browser.

```bash
node tests/run.mjs; echo "exit=$?"
```

### Browser suites

Open <http://127.0.0.1:8080/tests/>. The page runs the same suites in the browser and shows a
pass/fail summary. This verifies the modules under the browser's ES module loader.

### Byte budgets

```bash
find . -name '*.mjs' -not -path './tests/*' -exec cat {} + | wc -c
wc -c css/styles.css index.html
```

| Artifact | Hard budget | Expected |
|----------|-------------|----------|
| Shipped unminified JavaScript (runtime `.mjs`, tests excluded) | < 51,200 bytes | 32–40 KB |
| `css/styles.css` | < 20,480 bytes | 12–15 KB |
| `index.html` | < 10,240 bytes | 6–8 KB |

If a budget is exceeded, reduce code rather than minifying; the constitution measures unminified
source.

### Static safety checks

```bash
# Only the external module script should appear.
grep -n "<script" index.html

# No inline style attributes or event handlers.
grep -nE "style=|\son[a-z]+=" index.html

# No HTML injection or dynamic code evaluation.
grep -RInE "innerHTML|outerHTML|insertAdjacentHTML|eval\(|new Function" js || true

# No external runtime assets or CSS imports.
grep -RInE "(src|href)=\"https?://|@import|url\(https?://" index.html css js || true
```

All four checks should return no unexpected matches. The CSP meta tag must appear before any
stylesheet or module script:

```bash
grep -n "Content-Security-Policy" index.html
```

### Network check

1. Open DevTools > Network.
2. Disable cache and reload.
3. Confirm every request is same-origin (`127.0.0.1:8080`) and limited to `index.html`,
   `css/styles.css`, `js/*.mjs`, and the browser's favicon request.
4. Confirm no request contains note or label content.
5. Confirm the Console shows no CSP violations.

## Manual Smoke Tests

Run these in a disposable browser profile or export your data first. Use a fresh profile for the
storage and recovery scenarios.

### S1 — Sign in to private notes (P1)

- [ ] Clear all site data, open the app, and confirm only the login view is shown.
- [ ] Submit 20 invalid attempts covering wrong username, wrong password, empty fields, and case
      variants of the seeded credentials. Every attempt shows "Invalid username or password.",
      clears the password, returns focus to the username field, and displays no note data (SC-003).
- [ ] Submit `admin` / `Admin.123`. The Main view opens.
- [ ] Reload. The session survives and Main opens with no query or color filter.
- [ ] Close and reopen the browser. The session still survives.
- [ ] Log out. The login view returns and the app view is cleared.
- [ ] Sign in again. Notes and labels are still present.
- [ ] Clear only `quicknote.session.v1` in DevTools, then reload. The login view appears and notes
      are not deleted.
- [ ] Navigate away and use Back/Forward. No note content appears without a fresh session check.

### S2 — Capture a note quickly (P1)

- [ ] The composer starts collapsed as "Take a note…" and expands on activation.
- [ ] Create a note with content only. It appears at the top of Others; "Note saved" is announced;
      the composer resets and collapses; focus returns to the trigger.
- [ ] Create a note with a title only. It is accepted.
- [ ] Try to save with both fields empty or whitespace-only. No note is created; an inline hint
      asks for a title or content; the composer stays open with the input intact.
- [ ] Type 200 characters in the title and 20,000 in the content. The visible limit messages appear
      at the limits; stored notes are never silently truncated.
- [ ] Create a note with a non-default color and two labels. Both are applied and persist.
- [ ] Close a non-empty draft. The discard confirmation appears and requires confirmation.
- [ ] Close an empty composer. It collapses without a prompt.

### S3 — Edit a note and trust that it persists (P1)

- [ ] Activate a note. It expands inline; the rest of the list remains visible and scrollable.
- [ ] Change the title, content, color, and labels. The status moves from "Saving…" to "Saved"
      without stealing focus.
- [ ] Wait at least 500 ms, reload, and confirm every value persists.
- [ ] Clear both title and content. Saving is blocked with an inline message; the stored note is
      unchanged; closing requires the discard confirmation.
- [ ] Edit an archived note from Archive. The note remains archived.
- [ ] Confirm the edited note moves to the top of its section after a successful save.
- [ ] Open a second note while the first editor is open. The first saves and collapses first.
- [ ] Navigate to another view while a valid editor is open. The editor saves and collapses before
      the destination view appears.
- [ ] Confirm the editor help line documents the 500 ms autosave window and the possible loss of the
      last few keystrokes if the page is reloaded before "Saved".

### S4 — Pin important notes (P2)

- [ ] Pin a note. It moves to the Pinned section above Others.
- [ ] Pin several notes. They are ordered by modified time descending, then identifier ascending.
- [ ] Unpin a note. It returns to Others.
- [ ] Archive a pinned note. Its pin is cleared and it leaves Main.
- [ ] Confirm Archive and Trash expose no pin controls.
- [ ] Confirm the Pinned section is omitted when no note in the current scope is pinned.

### S5 — Archive notes without deleting them (P2)

- [ ] Archive an active note. No confirmation appears; it leaves Main and the label view and appears
      in Archive.
- [ ] Unarchive it. It returns to the top of Others with no pin.
- [ ] Edit an archived note. The archived state is preserved.
- [ ] Confirm Archive has a single list and no Pinned section.
- [ ] Open Archive with no archived notes. "No archived notes." and "Back to notes" are shown.

### S6 — Trash, restore, and delete (P2)

- [ ] Move an active note to Trash. The confirmation names the note and says it can be restored.
- [ ] Cancel the confirmation and verify the note is unchanged.
- [ ] Confirm. The note leaves Main and appears in Trash.
- [ ] Restore it. It returns to the top of Others.
- [ ] Move an archived note to Trash, then restore it. It returns to Archive.
- [ ] Open a trashed card. It is read-only and does not open the editor; only Restore, Delete
      forever, and Empty trash are available.
- [ ] Delete a note forever. The confirmation states the action cannot be undone; the record is
      removed.
- [ ] Empty the trash. The confirmation states the affected count; labels remain; notes are removed.
- [ ] Cancel a Delete forever confirmation and an Empty trash confirmation; both leave data unchanged
      (SC-010).
- [ ] Confirm Empty trash is disabled when the trash is empty.
- [ ] Reload and confirm trashed notes are not purged automatically.
- [ ] Confirm trashed notes are excluded from Main, label, and Archive search results, and are
      findable in Trash search.

### S7 — Organize with labels (P2)

- [ ] Create labels with 1–50 trimmed characters. They appear alphabetically and persist.
- [ ] Reject empty, whitespace-only, over-length, and case-insensitively duplicate names with a
      visible error.
- [ ] Assign two labels to a note. Both persist and appear as chips.
- [ ] Rename a label. Every assigned note shows the new name; assignments are preserved; notes do not
      reorder.
- [ ] Delete a label. The confirmation states how many notes will lose it; the notes are retained
      and the label is removed from them.
- [ ] Delete the label currently used as the active filter. The app returns to Main, clears the
      query and color filter, and announces "Label deleted".
- [ ] Open a label view. Only active notes with that label appear, with pinned matches in a Pinned
      section.
- [ ] Open a label with no active notes. The label empty state and "Show all notes" appear.

### S8 — Search within the current view (P2)

- [ ] Type in the search field. Results filter as you type; no form submission occurs.
- [ ] Confirm matching is a trimmed, case-insensitive substring of title or content.
- [ ] Confirm an empty or whitespace-only query applies no filtering.
- [ ] Search in Main, a label view, Archive, and Trash. Each search is scoped to its view.
- [ ] Combine a label view, a color filter, and a query. Results satisfy all conditions.
- [ ] Search for an impossible string. The empty state names the query and scope and offers
      "Clear search".
- [ ] Press Escape in the search field. The query clears; the current scope remains.
- [ ] Navigate to another view. The query and color filter are cleared.
- [ ] Search for `<img src=x onerror=alert(1)>`. It is displayed and matched literally; no alert
      fires and no markup is rendered.

### S9 — Organize and filter by color (P3)

- [ ] The color picker offers exactly ten named colors with visible names and a selected state that
      is not conveyed by color alone.
- [ ] Apply a color. The card background changes, the modified time updates, the note reorders, and
      the color persists after reload.
- [ ] Filter Main, a label view, Archive, and Trash by color. Only matching notes appear.
- [ ] Select "All colors". The filter clears.
- [ ] Combine a color filter with search. Both conditions apply.
- [ ] Navigate to another view. The color filter clears.
- [ ] Confirm note text is `#202124` on every palette background and the focus ring is visible.

### S10 — Export all data as a backup (P3)

- [ ] Create active, pinned, archived, and trashed notes plus at least one label.
- [ ] Choose "Export data". A file named `quick-note-backup-YYYY-MM-DD.json` downloads.
- [ ] Validate the JSON:

  ```bash
  python3 -m json.tool quick-note-backup-YYYY-MM-DD.json > /dev/null && echo valid
  ```

- [ ] Confirm `format` is `quick-note-backup`, `schemaVersion` is `1`, `exportedAt` is present,
      `notes` includes every state, `labels` includes every label, and no session data is present.
- [ ] Export with zero notes. The file contains empty `notes` and `labels` arrays and completion is
      announced.
- [ ] Confirm the export makes no network request; it is a local `Blob` download.

### S11 — Empty states, errors, and recovery (P3)

- [ ] Main with no active notes: "No notes yet." and "Create your first note" focuses the composer.
- [ ] Label with no active notes: "No notes with this label." and "Show all notes".
- [ ] Archive with no notes: "No archived notes." and "Back to notes".
- [ ] Trash with no notes: "Trash is empty.", "Back to notes", and a disabled Empty trash.
- [ ] Search with no matches: the message names the query and scope and offers "Clear search".
- [ ] Simulate a quota failure (see below). The editor keeps the unsaved text, an actionable error
      appears, and the note is not partially written.
- [ ] Simulate corrupt data (see below). The recovery panel appears; data is not overwritten; Retry
      works; Reset requires confirmation.
- [ ] Simulate a newer schema. The app shows a safe incompatibility message and does not overwrite.
- [ ] Load a stored note with empty title and content. It renders as "Untitled note" and cannot be
      saved until content is added.
- [ ] Disable JavaScript and reload. The static shell and `<noscript>` notice appear; no login form
      or other dead controls are shown.

## Accessibility Checks

- [ ] Complete every flow in S1–S10 with the keyboard alone.
- [ ] Tab order follows DOM order; no positive `tabindex` values exist.
- [ ] In the authenticated view, the skip link is the first focusable element, targets
      `#main-content`, and is visible on focus. The login view has no skip link.
- [ ] Focus is always visible; the 2 px `#202124` outline with 2 px offset is clear on every palette
      background.
- [ ] The login error, save status, and action feedback are announced through the appropriate live
      regions.
- [ ] The confirmation dialog starts on Cancel, traps focus, closes on Escape, and restores focus to
      its trigger.
- [ ] The label manager starts in the new-label input, traps focus, closes on Escape, and restores
      focus to "Manage labels".
- [ ] Closing the inline editor returns focus to the card's title button.
- [ ] Deleting, archiving, or trashing a note moves focus to the next card, or to the view heading or
      empty-state action when none remains.
- [ ] Run a screen-reader spot check (NVDA, JAWS, or VoiceOver) on login, Main, a card, the editor,
      the label manager, and the confirmation dialog. Confirm headings, landmarks, names, states,
      and live announcements.
- [ ] At 200% zoom, all controls remain usable and text does not clip.
- [ ] At 320 CSS pixels, the layout is single-column, the nav wraps or scrolls, and the body has no
      horizontal scrolling.
- [ ] With `prefers-reduced-motion: reduce`, non-essential transitions are disabled.
- [ ] Measure each palette background, body text, control border, and focus indicator with a ratio
      checker (browser DevTools color picker or WebAIM Contrast Checker), record every ratio, and
      confirm zero WCAG 2.1 AA failures. The lowest palette ratio is 6.74:1 against `#202124`.

## Storage, Migration, and Recovery Checks

Use a disposable profile for these checks. Export any real notes first.

### Inspect normal storage

With a small dataset, DevTools > Application > Local Storage should contain:

| Key | Expected |
|-----|----------|
| `quicknote.session.v1` | `{"authenticated":true,"establishedAt":"…"}` |
| `quicknote.data.v1` | The serialized note and label document |
| `quicknote.backend.v1` | `local` |

`quicknote.data.v1` must contain no session, search, filter, or UI state.

### Escalation to IndexedDB

With a disposable profile and the app on `local`, run this in the console:

```js
const { createEmptyState, serializeState } = await import('/js/domain/state.mjs');
const state = createEmptyState();
const now = new Date().toISOString();
for (let i = 0; i < 500; i += 1) {
  state.notes.push({
    id: `seed-${String(i).padStart(4, '0')}`,
    title: `Seed note ${i}`,
    content: 'Migration smoke test',
    color: 'default',
    pinned: false,
    archived: false,
    trashed: false,
    labelIds: [],
    createdAt: now,
    updatedAt: now
  });
}
localStorage.setItem('quicknote.data.v1', serializeState(state));
localStorage.setItem('quicknote.backend.v1', 'local');
location.reload();
```

After reload:

```js
localStorage.getItem('quicknote.backend.v1'); // "idb"
localStorage.getItem('quicknote.data.v1');    // null
```

In DevTools > Application > IndexedDB > `quicknote` > `state`, key `app` contains the same document.
Reload again and confirm all 500 notes remain. This verifies the write-verify-remove migration and
that the app does not downgrade.

To clean up, use DevTools > Application > Storage > Clear site data, then reload. If a connection
blocks deletion, close the tab and clear the site data from a new tab.

### Quota failure

With a disposable profile on the `local` backend:

```js
const chunk = 'x'.repeat(100_000);
try {
  for (let i = 0; i < 60; i += 1) localStorage.setItem(`quota-${i}`, chunk);
} catch (error) {
  console.log('quota reached', error.name);
}
```

Then create or edit a note. The save should fail with the quota message, the editor or composer
should keep the text, and Retry should be offered. Remove the `quota-*` keys and retry the save.

### Corrupt data

```js
localStorage.setItem('quicknote.data.v1', '{not json');
localStorage.setItem('quicknote.backend.v1', 'local');
location.reload();
```

Expected: the recovery panel appears, `quicknote.data.v1` still contains `{not json`, Retry
re-attempts the load, and Reset opens a destructive confirmation. After confirming Reset, the data
key and backend marker are removed and the app starts empty. The session is not cleared unless you
log out.

### Newer schema

```js
localStorage.setItem('quicknote.data.v1', JSON.stringify({
  schemaVersion: 99,
  notes: [],
  labels: []
}));
localStorage.setItem('quicknote.backend.v1', 'local');
location.reload();
```

Expected: a safe incompatibility message; the stored value is not overwritten or downgraded.

### Storage disabled

Use a browser profile or setting that blocks site storage (for example, a restricted private mode).
The app should show a blocking, actionable explanation and must not appear to save. Re-enable
storage and reload.

## Performance Checks

- [ ] On the Performance baseline from `spec.md` (localhost, cache disabled, 4-core/8 GB/SSD laptop
      on current Chrome or Firefox), a cold load paints the static shell without layout shift and
      Main becomes interactive within 2 seconds.
- [ ] Seed 1,000 notes using the escalation snippet with 1,000 iterations. On the Performance
      baseline, search for a term and confirm results appear within 300 ms of the final keystroke,
      including the 120 ms debounce.
- [ ] Scroll and filter the 1,000-note list; confirm the page remains responsive and focus is not
      lost when cards are reused.
- [ ] Confirm the app makes zero third-party requests and loads no web fonts or images.

## If a Smoke Test Fails

1. Stop and do not clear site data; preserve the evidence.
2. Export your data if the app still allows it.
3. Record the scenario ID (for example, `S6`), the expected and actual result, any Console errors,
   any failed network requests, the storage backend and keys, and the browser version.
4. Reload and retry once. If the failure repeats, reproduce it in a disposable profile before
   changing data.
5. If the app shows the recovery panel, use Retry first. Do not confirm Reset until you have
   exported or accepted the loss.
6. File a defect with the scenario ID, reproduction steps, and the recorded evidence.

## Definition of Done

- [ ] `node tests/run.mjs` exits `0` with `0 failed`.
- [ ] The browser test page passes all suites.
- [ ] JavaScript is under 50 KB, CSS under 20 KB, and HTML under 10 KB, unminified.
- [ ] All S1–S11 scenarios pass in a fresh profile.
- [ ] All accessibility checks pass, including keyboard-only operation and 200% zoom.
- [ ] No third-party runtime requests; no note content in any request.
- [ ] CSP is present and the Console shows no CSP violations.
- [ ] No `innerHTML`, `eval`, inline scripts, inline styles, or inline event handlers are used for
      user content.
- [ ] Storage migration, quota failure, corrupt data, newer schema, and storage-disabled paths are
      verified.
- [ ] No-JavaScript fallback shows the static shell and `<noscript>` notice with no dead controls.
- [ ] The interface help documents the 500 ms autosave window and the demo authentication caveat.
- [ ] No unresolved `NEEDS CLARIFICATION` items remain in the plan or specification.

## Troubleshooting

| Symptom | Cause and fix |
|---------|---------------|
| Modules fail to load | The app was opened with `file://` or the server returns the wrong MIME type. Serve over HTTP and check `Content-Type: text/javascript` for `.mjs`. |
| Login always fails | Credentials are case-sensitive: `admin` / `Admin.123`. Confirm Caps Lock is off. |
| Data does not persist | Browser storage is disabled or full. Check DevTools > Application and the error region. |
| The app shows a recovery panel | Stored data is corrupt or from a newer schema. Export if possible, then Retry or Reset with confirmation. |
| The app opens on IndexedDB after deleting notes | This is intentional: the app never downgrades from IndexedDB to `localStorage`. |
| Node tests fail on a DOM API | The Node runner must import only pure domain, store, auth, and export modules. Move browser-only checks to the browser runner. |
| Port 8080 is busy | Start the server on another port, for example `python3 -m http.server 8081 --bind 127.0.0.1`. |
| A stale module is served | Hard-reload or disable cache in DevTools. There is no service worker or build cache. |

## Related Documents

- [Specification](./spec.md)
- [Implementation plan](./plan.md)
- [Research decisions](./research.md)
- [Data model](./data-model.md)
- [UI contract](./contracts/ui-contract.md)
- [Storage schema](./contracts/storage-schema.md)
- [Module API](./contracts/module-api.md)
- [Requirements checklist](./checklists/requirements.md)
