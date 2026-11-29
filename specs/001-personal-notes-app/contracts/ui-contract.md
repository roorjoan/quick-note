# UI Contract: quick-note Personal Notes

**Feature**: `001-personal-notes-app`

**Date**: 2026-11-29

**Scope**: This contract defines the user-facing structure, interaction attributes, keyboard
behavior, focus rules, ARIA requirements, empty states, and confirmation copy. It is binding for
the implementation and for the acceptance tests in [quickstart.md](../quickstart.md).

## Document Shell

`index.html` is the only entry document. It contains, in order:

1. A static top bar with the `quick-note` wordmark and a one-line description.
2. A visible application root (`#app-root`) containing a static, non-interactive `#boot` panel that
   explains JavaScript is required and reserves the main region.
3. A `<noscript>` notice explaining that JavaScript is required.
4. `<script type="module" src="js/app.mjs"></script>`.

`app.mjs` replaces `#boot` with either the login view or the authenticated app. Without JavaScript,
the boot panel and `<noscript>` notice remain; no interactive control is exposed. No inline scripts,
styles, or event handlers are allowed. All styling comes from `css/styles.css`.

The app root contains:

```text
#app-root
├── #boot                       (static, non-interactive, replaced on boot)
├── #login-view                 (unauthenticated)
│   ├── h1 "Sign in"
│   ├── form#login-form
│   └── #login-error            (role="alert")
├── #app-view                   (authenticated, hidden until session verified)
│   ├── a.skip-link             (first focusable element; targets #main-content)
│   ├── header.app-header
│   │   ├── search form
│   │   ├── export button
│   │   └── logout button
│   ├── nav#primary-nav
│   │   ├── Main / Archive / Trash
│   │   ├── label list
│   │   └── Manage labels button
│   ├── main#main-content
│   │   ├── view heading
│   │   ├── color filter group
│   │   ├── composer (Main only)
│   │   ├── note list or empty state
│   │   └── recovery panel (when needed)
│   ├── #status-region          (role="status", aria-live="polite")
│   └── #error-region           (role="alert")
├── dialog#confirm-dialog
└── dialog#label-dialog
```

The login view and app view are mutually exclusive. Note content is never rendered while the login
view is active. On logout, the app view is cleared and hidden before the login view is shown.

## View State

| View | Scope | Entry | Exit |
|------|-------|-------|------|
| Login | None | Boot without a valid session; logout; direct load while signed out | Successful sign-in to Main |
| Main | `!trashed && !archived` | Default after sign-in; nav; unarchive; restore; last label removed | Label, Archive, Trash, search, logout |
| Label | Main scope plus selected label | Select a label | Main, Archive, Trash, another label, search, logout |
| Archive | `!trashed && archived` | Nav; archive action | Main, Trash, label, search, logout |
| Trash | `trashed` | Nav; trash action | Main, Archive, label, search, logout |
| Search results | Current scope plus query and color filter | Type a non-empty query | Clear search, Escape, navigate, logout |

Navigation uses buttons, not URL routes. The current view is marked with `aria-current="page"`.
Reload always returns to Main with an empty query and no color filter. Search results are a mode of
the current scope, not a separate navigation item. The view heading changes to
`Search results in {scope}` while a query is active.

Views do not push browser history entries. Back and Forward therefore cannot restore a note view
from history; on any load, and on `pageshow` including a back-forward cache restore, the session is
re-checked before note content is rendered. If the session was cleared externally, note content is
removed from the DOM and the login view is shown; notes are not deleted.

## Login View

- A single `<h1>` "Sign in", a labelled username field, a labelled password field, and a native
  submit button.
- A visible note: "Demo sign-in for local use only. This account is not real security." The seeded
  credentials are `admin` / `Admin.123`.
- Enter submits. Invalid credentials show "Invalid username or password." in `#login-error` with
  `role="alert"`, clear the password, and focus the username field.
- No note data, navigation, counts, or label names are present in the document while the login view
  is active.

## Components

### Top bar and app header

- The top bar is static and always visible.
- The authenticated header contains a search form, an Export button, and a Logout button.
- Search: `<form role="search">` with a visible or visually hidden label "Search notes", an
  `<input type="search">`, and a clear button when the query is non-empty. Input is debounced at
  120 ms and never causes a form submission.
- Export and Logout are native buttons with visible text or an accessible name.

### Primary navigation

- A `<nav aria-label="Primary">` with buttons for Main, Archive, and Trash.
- Labels are listed alphabetically as buttons. The selected label uses `aria-current="page"`.
- "Manage labels" opens `#label-dialog`.
- On narrow screens the nav wraps or scrolls horizontally without causing body horizontal scroll.

### Color filter

- A `role="group"` labelled "Filter by color".
- One "All colors" button plus one button per palette color.
- Single-select. The active button has `aria-pressed="true"` and a non-color indicator (checkmark or
  border) in addition to its accessible name.
- Selecting a color filters the current scope. Selecting "All colors" clears the filter.
- Navigation clears the filter.

### Quick-capture composer

- Present on Main only, collapsed as a button labelled "Take a note…".
- Expanding reveals a form with:
  - Title input, `maxlength="200"`, optional.
  - Content textarea, `maxlength="20000"`, optional individually but at least one of title/content
    must be non-empty.
  - A visible character counter for each field. Within 20 characters of the limit the counter is
    shown; at the limit it reads "200 character limit reached" or "20,000 character limit reached".
    The browser blocks additional typing, and the message explains why. Stored notes are never
    truncated.
  - Color radio group with a `fieldset`/`legend` and visible color names.
  - Label checkbox group; new notes have no labels unless the user selects them.
  - Save and Close buttons.
- A short help line reads: "Saves automatically after 500 ms. Reloading before “Saved” can lose the
  last few keystrokes."
- Save is disabled only while a save is in flight; validation errors are shown inline and through
  the error region.
- On success: announce "Note saved", reset and collapse the composer, and return focus to the
  "Take a note…" button.
- Close with a non-empty draft opens the discard confirmation. Close with an empty draft collapses
  immediately. Escape follows the same rule.
- A failed save keeps the composer open with all input intact and shows an actionable error.

### Note card

- A semantic `<article>` with `data-note-id` and `data-color`.
- The title is a native button that opens the inline editor. When the title is empty, the button
  text is "Untitled note". The title button is the keyboard and assistive-technology entry point to
  the editor. The article's accessible name is the note title or a content excerpt.
- The card shows a plain-text content preview limited to the first 240 characters, visually clamped
  to three lines. Full content is available in the editor. Clicking the preview area also opens the
  editor, except when the click lands on an action button or a label chip.
- Labels appear as chips; show at most three and a "+N more" chip with an accessible name listing
  the remainder.
- Card actions are native buttons with accessible names that include the note name:
  - Main and label views: Pin/Unpin, Archive, Move to trash.
  - Archive: Unarchive, Move to trash.
  - Trash: Restore, Delete forever.
- The Pinned section is omitted when no note in the current scope is pinned. The Others section is
  omitted when empty.
- Trashed cards are read-only and do not open the editor.
- Cards are not drag-and-drop targets.

### Inline editor

- Expands the card in place; the rest of the list stays visible and scrollable.
- At most one editor is open. Opening another note flushes and closes the current editor first; if
  the current draft is invalid, the discard confirmation is shown before the second note opens.
- Fields: title, content, color radio group, label checkbox group. The same visible character
  counters and limit messages as the composer apply.
- Status line inside the editor: "Saving…", "Saved", or "Not saved" with an error action.
- Actions: Close, Pin/Unpin (active and label views only), Archive/Unarchive (active, label, and
  archive views), Move to trash (not in Trash).
- Autosave after 500 ms of inactivity and on close. Closing with an invalid empty note opens the
  discard confirmation. Structural actions flush the draft first.
- A short help line documents the 500 ms autosave window and the possibility of losing the last few
  keystrokes if the page is reloaded before "Saved" appears.
- Navigating away with a valid editor open saves and collapses it before the destination view is
  shown. Navigating away with an invalid draft follows the discard confirmation rule.
- Escape follows the close behavior. Focus returns to the card's title button when the editor
  collapses.
- The editor is not a modal and does not trap focus.

### Label manager

- A native `<dialog id="label-dialog">` opened by "Manage labels".
- Contains a "New label" form, an alphabetical list of labels, and per-label Rename and Delete
  actions.
- Rename uses an inline text field with Save and Cancel. Delete uses an inline confirmation row
  that states how many notes will lose the label; the notes themselves are not deleted.
- Validation errors are shown inline and through the error region.
- Focus starts in the new-label input. Closing returns focus to the "Manage labels" button.

### Confirmation dialog

- A native `<dialog id="confirm-dialog">` with a title, message, Cancel, and a destructive Confirm
  button.
- `showModal()` is used. Focus starts on Cancel. Escape and Cancel resolve false. Confirm resolves
  true and closes.
- Focus returns to the trigger after close.
- Confirmation is required for: move to trash, delete forever, empty trash, delete label, discard a
  non-empty draft, discard invalid editor changes, and reset local data.

### Status and errors

- `#status-region` is `role="status"` with `aria-live="polite"`. It receives non-blocking messages
  such as "Note saved", "Note pinned", "Note unpinned", "Note archived", "Note unarchived",
  "Moved to trash", "Restored", "Note deleted", "Trash emptied", "Label created", "Label renamed",
  "Label deleted", and "Export ready". Save feedback appears within 100 ms of the write completing
  and never blocks editing or steals focus.
- `#error-region` is `role="alert"`. It receives errors with a cause and a next step, remains until
  dismissed or resolved, and includes a Retry action where applicable.
- The editor and composer also show an inline save status. Avoid announcing the same message twice;
  the inline status is used for autosave, the global status for actions.

### Empty states

| View | Message | Action |
|------|---------|--------|
| Main | "No notes yet." | "Create your first note" focuses the composer trigger. |
| Label | "No notes with this label." | "Show all notes" returns to Main. |
| Archive | "No archived notes." | "Back to notes" returns to Main. |
| Trash | "Trash is empty." | "Back to notes" returns to Main; Empty trash is disabled. |
| Search | `No notes match "{query}" in {scope}.` | "Clear search" clears the query and restores the scope. |

The message and action are visible text, not icon-only. The empty state is inside the main region
and follows the view heading.

### Behavioral edge cases

| Condition | Required behavior |
|-----------|-------------------|
| Active label is deleted while its view is open | Switch to Main, clear the query and color filter, and announce "Label deleted". Notes are retained. |
| Note is trashed while an active or archive search is showing | Remove it from those results immediately; it becomes findable in Trash search. |
| Empty trash with zero notes | Disable the action; no confirmation opens. |
| Session flag removed externally | On the next load or `pageshow`, show login and remove note content from the DOM; notes remain stored. |
| Navigation while a valid editor is open | Save and collapse the editor before showing the destination view. |
| Navigation while the editor has an invalid empty draft | Follow the discard confirmation rule before navigating. |
| Second note opened while editing | Save and collapse the current editor first; if invalid, confirm discard before opening the second. |
| Reload before "Saved" appears | At most the last 500 ms of typing may be lost; the editor help line documents this. |
| Two tabs open | No live synchronization; last write wins and the other tab sees it after reload or view refresh. |
| Equal or out-of-order timestamps | Order by modified time descending, then note identifier ascending. |
| Long unbroken text | Wrap within the card and editor; no body horizontal scrolling at 320 CSS pixels. |
| Query contains `<`, `>`, quotes, or HTML-like text | Match and display it literally; never interpret it as markup. |
| Stored note has empty title and content | Render "Untitled note"; keep it editable but refuse to save until content is added. |
| Storage is disabled | Show a blocking, actionable message; never appear to save. |
| Corrupt data or a newer schema | Show the recovery panel; do not overwrite. Reset requires confirmation. |

### Recovery panel

- Shown instead of the note list when stored data is corrupt or a newer schema is detected.
- Heading: "We couldn't read your saved notes."
- Explanation and two actions: "Retry" and "Reset local data".
- Reset opens the confirmation dialog and states that all notes and labels will be deleted.
- The app never overwrites corrupt data before the user confirms a reset.

## Action Attributes

Event delegation uses `data-action` values. Buttons must be native controls with the appropriate
type. The implementation may add data attributes for IDs and colors.

| `data-action` | Trigger | Effect |
|---------------|---------|--------|
| `show-main` | Nav | Switch to Main; clear query and color filter. |
| `show-archive` | Nav | Switch to Archive; clear query and color filter. |
| `show-trash` | Nav | Switch to Trash; clear query and color filter. |
| `select-label` | Label button | Switch to that label view; clear query and color filter. |
| `manage-labels` | Nav | Open the label manager. |
| `clear-search` | Empty state or search clear button | Clear the query. |
| `filter-color` | Color filter button | Set or clear the color filter. |
| `open-note` | Card title button | Open the inline editor. |
| `close-editor` | Editor | Flush and close the editor. |
| `pin-note` / `unpin-note` | Card or editor | Toggle pin. |
| `archive-note` / `unarchive-note` | Card or editor | Toggle archive. |
| `trash-note` | Card or editor | Confirm, then move to trash. |
| `restore-note` | Trash card | Restore. |
| `delete-note` | Trash card | Confirm, then delete forever. |
| `empty-trash` | Trash view | Confirm, then empty trash. |
| `save-composer` | Composer | Validate and create the note. |
| `close-composer` | Composer | Collapse or confirm discard. |
| `create-label` | Label manager | Create a label. |
| `rename-label` | Label manager | Rename a label. |
| `delete-label` | Label manager | Confirm and delete a label. |
| `export-data` | Header | Download JSON. |
| `logout` | Header | End the session and show login. |
| `retry-save` | Error surface | Retry the failed persistence action. |
| `retry-load` | Recovery panel | Reload stored data. |
| `reset-data` | Recovery panel | Confirm and clear local data. |
| `dismiss-error` | Error region | Dismiss the current error. |

## Keyboard and Focus

| Context | Keyboard behavior |
|---------|-------------------|
| All controls | Tab moves in DOM order; Enter and Space activate native buttons. |
| Login | Enter submits; invalid credentials clear the password and focus the username field. |
| Navigation | Tab through view and label buttons; Enter/Space activates. |
| Search | Typing filters; Escape clears the query when the field is focused; no form submission. |
| Composer | Escape closes with the same confirmation rule as the Close button. |
| Editor | Escape closes with the same rule as Close. Focus stays in the editor while typing. |
| Color picker | Native radio group arrow-key behavior; visible names and selected state. |
| Label picker | Native checkbox behavior; Space toggles. |
| Confirm dialog | Focus starts on Cancel; Escape cancels; Tab stays inside the dialog. |
| Label manager | Focus starts in the new-label input; Escape closes; Tab stays inside. |
| After delete | Focus moves to the next card, or the view heading/empty-state action if none. |
| After archive/trash | Focus moves to the next card, or the view heading/empty-state action. |
| After create | Focus returns to the composer trigger. |
| After editor close | Focus returns to the card title button. |

No positive `tabindex` values. No focus traps outside native modal dialogs. Focus indicators are a
2 px `#202124` outline with a 2 px offset; against every palette background the minimum contrast is
6.74:1, above the 3:1 requirement.

## ARIA and Semantics

- One `<h1>` per visible view: "Sign in", "Notes", the label name, "Archive", "Trash", or
  "Search results".
- Landmarks: `header`, `nav aria-label="Primary"`, `main id="main-content"`.
- In the authenticated app view, a skip link is the first focusable element and targets
  `#main-content`. The login view is a single short form and has no skip link.
- `aria-current="page"` on the active nav button.
- `aria-pressed` on pin/unpin and color filter buttons.
- `aria-labelledby` on dialogs; `aria-describedby` on the confirmation message.
- `role="status"` with `aria-live="polite"` for save and action feedback.
- `role="alert"` for errors.
- Icon-only buttons have an `aria-label` that includes the note name and action.
- The color radio group uses `fieldset` and `legend`; each option has a visible name and a native
  radio input.
- The label checkbox group uses `fieldset` and `legend`.
- Decorative SVG icons are `aria-hidden="true"` and `focusable="false"`.

## Confirmation Copy

| Action | Title | Message | Confirm label |
|--------|-------|---------|---------------|
| Move to trash | "Move note to trash?" | `"{note}" will be moved to Trash. You can restore it later.` | "Move to trash" |
| Delete forever | "Delete note forever?" | `"{note}" will be permanently deleted. This cannot be undone.` | "Delete forever" |
| Empty trash | "Empty trash?" | `Permanently delete {n} note(s)? This cannot be undone.` | "Empty trash" |
| Delete label | "Delete label?" | `"{name}" will be removed from {n} note(s). The notes will not be deleted.` | "Delete label" |
| Discard draft | "Discard draft?" | "Your unsaved note will be lost." | "Discard" |
| Discard invalid edits | "Discard changes?" | "This note needs a title or some content. Your invalid changes will be lost." | "Discard" |
| Reset local data | "Reset local data?" | "All notes and labels will be permanently deleted. This cannot be undone." | "Reset data" |

`{note}` is the note title, or the first 60 characters of content, or "Untitled note". `{n}` is the
affected count.

## Error and Status Copy

| Condition | Message | Next step |
|-----------|---------|-----------|
| Invalid login | "Invalid username or password." | Clear password, focus username. |
| Storage quota | "Storage is full. Export your notes, then delete some or empty the trash." | Retry save after freeing space. |
| Storage unavailable | "Browser storage is unavailable. Enable storage for this site and reload." | Reload. |
| Corrupt data | "We couldn't read your saved notes." | Retry or reset with confirmation. |
| Newer schema | "This data was saved by a newer version of quick-note." | Reload or reset with confirmation. |
| No search results | `No notes match "{query}" in {scope}.` | Clear search. |
| Save success | "Saved" (inline) or "Note saved" (global). | None. |
| Save failure | "Not saved. Check storage and try again." | Retry. |
| Export success | "Export ready." | None. |

## Responsive and Motion

- At 320 CSS pixels the layout is a single column; the nav wraps or scrolls horizontally; no body
  horizontal scrolling.
- At 200% zoom all controls remain usable and text does not clip.
- `prefers-reduced-motion: reduce` disables non-essential transitions.
- The note grid uses `repeat(auto-fill, minmax(240px, 1fr))` and a stable gap.
- No web fonts, images, or external assets are loaded.

## Test Hooks

- `data-note-id` on each card and editor.
- `data-action` on every delegated control.
- `data-color` on cards, swatches, and filter buttons.
- `data-state="main|archive|trash"` on the app root for smoke-test assertions.
- `#status-region`, `#error-region`, `#login-error`, and the empty-state containers are stable
  selectors.
