# Feature Specification: quick-note Personal Notes

**Feature Branch**: `001-personal-notes-app`

**Created**: 2026-11-29

**Status**: Draft

**Input**: User description: "Create a Google Keep-inspired personal note-taking web application for a single authenticated user to capture, organize, find, and manage personal notes and ideas in a fast, lightweight interface, compliant with the project constitution."

## Clarifications

### Session 2026-11-29

- Q: When a user opens an existing note, should it expand in place within the notes list or open in a modal dialog? → A: Expand inline within the notes list; the rest of the list remains visible, and closing returns focus to the note card.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sign in to private notes (Priority: P1)

A person opens quick-note and must sign in with the seeded local account before any note content
is shown. The session survives reloads and browser restarts until the user explicitly logs out.

**Why this priority**: The product is defined as private, single-user notes. Without the access
gate, every other capability exposes personal content, so this is the first slice that must exist.

**Independent Test**: Clear all site data, open the app, attempt invalid and valid credentials,
reload, and log out. Confirms the gate, error handling, persistence choice, and logout behavior
without requiring any note features.

**Acceptance Scenarios**:

1. **Given** no active session, **When** the app opens, **Then** only the login view is shown and
   no note or label content exists in the rendered document.
2. **Given** the seeded credentials `admin` / `Admin.123`, **When** the user submits them,
   **Then** the main notes view opens with the user's saved notes.
3. **Given** a wrong username, wrong password, empty field, or any case variation of the seeded
   credentials, **When** the user submits, **Then** a single generic error ("Invalid username or
   password") is shown, the password field is cleared, focus returns to the username field, and no
   note data is shown.
4. **Given** an authenticated session, **When** the page is reloaded, **Then** the user remains
   signed in and lands on the main notes view with data unchanged.
5. **Given** an authenticated session, **When** the user logs out, **Then** the session ends, the
   login view is shown, and browser Back does not reveal note content.
6. **Given** no active session, **When** the user requests any internal view or URL directly,
   **Then** the login view is shown and the requested view is not rendered until sign-in succeeds.

---

### User Story 2 - Capture a note quickly (Priority: P1)

An authenticated user opens a compact composer, types a thought, optionally adds a title, color,
and labels, and saves it as a note. Title is optional; content or title alone is enough.

**Why this priority**: Capture is the primary job of the product. Without it there is nothing to
organize, find, or manage.

**Independent Test**: From an empty account, create one note with only content and one with only a
title. Verify both appear immediately, the empty composer is rejected, and the saved state is
reported to the user.

**Acceptance Scenarios**:

1. **Given** the main view, **When** the composer is activated, **Then** it expands to reveal a
   title field, content field, color picker, label picker, and Save and Close actions.
2. **Given** a non-empty content and no title, **When** the user saves, **Then** a note is created
   with an empty title, default white color, no labels, and active/unpinned/untrashed state, and it
   appears at the top of the "Others" section.
3. **Given** a non-empty title and empty content, **When** the user saves, **Then** the note is
   created successfully.
4. **Given** both title and content are empty or whitespace only, **When** the user attempts to
   save, **Then** no note is created, an inline hint asks for a title or some content, and the
   composer stays open with the user's input intact.
5. **Given** a successful save, **When** the save completes, **Then** a non-blocking "Note saved"
   status is announced, the composer resets to its collapsed state, and focus returns to the
   composer trigger.
6. **Given** a non-empty unsaved draft, **When** the user closes the composer, **Then** a
   confirmation asks whether to discard the draft; an empty composer closes without confirmation.

---

### User Story 3 - Edit a note and trust that it persists (Priority: P1)

A user opens an existing note in place, changes its title, content, color, or labels, and sees the
change saved automatically. After reloading the page, the note still shows the change.

**Why this priority**: Notes are only useful if they can be corrected and if edits survive. This is
the persistence promise of the product.

**Independent Test**: Create a note, open it inline, confirm the surrounding list stays visible,
edit every editable field, wait for the saved indicator, reload, and confirm all values. Also clear
both title and content to confirm the empty-note rule.

**Acceptance Scenarios**:

1. **Given** an existing note, **When** the user opens it, **Then** the card expands in place into
   an editor showing its title, content, color, and assigned labels while the rest of the list
   remains visible and scrollable.
2. **Given** the editor is open, **When** the user stops typing for 500 ms or closes the editor,
   **Then** changes are saved and a visible status moves from "Saving…" to "Saved" without
   blocking further editing or moving focus.
3. **Given** a saved edit, **When** the page is reloaded, **Then** the edited title, content,
   color, and labels are unchanged.
4. **Given** an existing note, **When** the user clears both title and content, **Then** saving is
   blocked with an inline message, the editor keeps the user's text, and the stored note remains
   unchanged; closing the editor in this state requires confirmation before the invalid changes are
   discarded.
5. **Given** a save fails because storage is full, **When** the failure occurs, **Then** the
   editor retains the unsaved text, an actionable error is shown, and the note is not partially
   written.
6. **Given** a successful edit, **When** the note list is shown, **Then** the note's modified time
   is updated and the note moves to the top of its current section.
7. **Given** an inline editor is open, **When** the user closes it, **Then** it collapses back to a
   card showing the saved values, the surrounding list remains in place, and focus returns to that
   card.

---

### User Story 4 - Pin important notes and control ordering (Priority: P2)

A user pins one or more active notes so they stay in a dedicated "Pinned" section above the rest,
and unpins them when they are no longer important.

**Why this priority**: Pinning is the main way a Keep-style user keeps current work visible. It
depends on capture and editing but adds the first layer of organization.

**Independent Test**: With three notes, pin one and verify it appears in the Pinned section above
all unpinned notes; unpin it and verify it returns to the top of Others.

**Acceptance Scenarios**:

1. **Given** an active note, **When** the user pins it, **Then** it moves to the Pinned section at
   the top of the main view and the note's modified time is updated.
2. **Given** at least one pinned and one unpinned note, **When** the main view is displayed,
   **Then** Pinned appears above Others, and each section is ordered by most recently modified
   first with note identifier ascending as the tie-breaker.
3. **Given** a pinned note, **When** the user unpins it, **Then** it returns to the Others section
   at the top.
4. **Given** no pinned notes, **When** the main view is displayed, **Then** the Pinned heading and
   section are not rendered.
5. **Given** an archived or trashed note, **When** it is viewed, **Then** no pin control is
   available and its pin flag is false.

---

### User Story 5 - Archive notes without losing them (Priority: P2)

A user archives a note that is no longer active but should be kept. It disappears from the main
view and is available in the Archive view, from which it can be restored.

**Why this priority**: Archiving keeps the main view focused without deleting information, which is
a core organizing behavior.

**Independent Test**: Archive a note from the main view, verify it leaves the main view and appears
in Archive, then unarchive it and verify it returns to the top of Others.

**Acceptance Scenarios**:

1. **Given** an active or pinned note, **When** the user archives it, **Then** it is removed from
   the main view, its pinned flag is cleared, and it appears in the Archive view.
2. **Given** a pinned note, **When** it is archived, **Then** it does not appear in any Pinned
   section while archived.
3. **Given** an archived note, **When** the user unarchives it, **Then** it returns to the top of
   the Others section in the main view with no pin.
4. **Given** an archived note, **When** the user edits it, **Then** the edit is saved and the note
   remains archived.
5. **Given** no archived notes, **When** the Archive view is opened, **Then** the defined archive
   empty state is shown.
6. **Given** an active note, **When** the user archives it, **Then** no confirmation is required
   because the action is reversible and does not destroy content.

---

### User Story 6 - Trash, restore, and permanently delete (Priority: P2)

A user moves notes to Trash with confirmation, restores them to their previous location, and
permanently deletes individual notes or empties the trash when sure.

**Why this priority**: Safe deletion is required for trust. Users must be able to undo mistakes and
must never lose a note through a single accidental click.

**Independent Test**: Move a note to Trash, confirm it is absent from Main and Archive, restore it,
trash it again, permanently delete it, then verify Empty Trash removes the remainder after
confirmation.

**Acceptance Scenarios**:

1. **Given** a non-trashed note, **When** the user chooses "Move to trash", **Then** a confirmation
   names the note and explains that it can be restored from Trash; cancelling leaves the note
   unchanged.
2. **Given** the confirmation is accepted, **When** the move completes, **Then** the note leaves
   its current view, its pin is cleared, its archived origin is preserved, and it appears at the
   top of Trash.
3. **Given** a trashed note that was active, **When** the user restores it, **Then** it returns to
   the Others section of the main view with no pin.
4. **Given** a trashed note that was archived, **When** the user restores it, **Then** it returns
   to the Archive view with no pin.
5. **Given** a note in Trash, **When** the user chooses "Delete forever", **Then** a confirmation
   names the note and states that the action cannot be undone; on confirmation the note is removed
   permanently.
6. **Given** one or more notes in Trash, **When** the user chooses "Empty trash", **Then** a
   confirmation states the number of notes and that the action cannot be undone; on confirmation
   all trashed notes are removed and labels are unaffected.
7. **Given** a note in Trash, **When** it is displayed, **Then** its content is read-only and only
   Restore, Delete forever, and Empty trash actions are available.
8. **Given** notes in Trash, **When** time passes without user action, **Then** they remain in
   Trash indefinitely; there is no automatic purge.

---

### User Story 7 - Organize with labels (Priority: P2)

A user creates named labels, assigns one or more to notes, renames them, and deletes them. Selecting
a label shows only the active notes carrying it.

**Why this priority**: Labels are the primary cross-cutting organization tool and make a growing
note collection usable.

**Independent Test**: Create two labels, assign both to a note, filter by one, rename it, and delete
the other. Verify the note keeps its content and the remaining label updates everywhere.

**Acceptance Scenarios**:

1. **Given** the authenticated app, **When** the user creates a label with a unique name of 1–50
   trimmed characters, **Then** it appears in the label list and persists across reload.
2. **Given** an existing label, **When** the user creates or renames another label to the same name
   ignoring case and surrounding whitespace, **Then** the change is rejected with a visible error.
3. **Given** a note editor, **When** the user assigns two labels, **Then** both are stored, shown on
   the note card, and survive reload.
4. **Given** a label selected in the navigation, **When** the label view opens, **Then** only active
   notes assigned that label are shown, with pinned matches in a Pinned section above the rest.
5. **Given** a label assigned to notes, **When** the user renames it, **Then** every assigned note
   shows the new name without individual edits.
6. **Given** a label assigned to notes, **When** the user deletes it, **Then** a confirmation states
   how many notes will lose the label; on confirmation the label is removed from those notes and
   the notes themselves are retained.
7. **Given** a label with no active notes, **When** its view is opened, **Then** the defined label
   empty state is shown.

---

### User Story 8 - Search within the current scope (Priority: P2)

A user types in the search field and sees matching notes from the view they are currently in,
combined with any active label and color filters.

**Why this priority**: Finding an existing note is as important as capturing it, and scoped search
prevents archived or trashed notes from polluting active results.

**Independent Test**: Create notes with distinguishable titles and content, then search from Main,
Archive, and Trash, verifying each scope only returns its own notes and that a label filter narrows
results further.

**Acceptance Scenarios**:

1. **Given** active notes, **When** the user types a query matching a title, **Then** matching
   active notes are shown as the user types, without submitting a form.
2. **Given** a query differing only in letter case from the stored text, **When** the user searches,
   **Then** the match is found.
3. **Given** an empty or whitespace-only query, **When** the search field is cleared, **Then** no
   search filtering is applied and the normal view is shown.
4. **Given** the Archive view, **When** the user searches, **Then** only archived notes are
   returned; the same rule applies to Trash and to the active-only label view.
5. **Given** a label view and an active color filter, **When** the user searches, **Then** results
   satisfy the scope, the label, the color, and the query together.
6. **Given** no notes match, **When** results are displayed, **Then** an empty state names the query
   and the current scope and offers a "Clear search" action.
7. **Given** an active search, **When** the user navigates to another view, **Then** the query and
   color filter are cleared and the destination view opens unfiltered.

---

### User Story 9 - Organize and filter by color (Priority: P3)

A user assigns one of a fixed set of note colors and filters the current view by color.

**Why this priority**: Color is a secondary visual grouping aid. It adds value once capture,
labels, and search exist but is not required for a usable MVP.

**Independent Test**: Assign a non-default color to a note, filter the main view by that color,
verify only matching notes remain, and confirm the choice survives reload.

**Acceptance Scenarios**:

1. **Given** a note, **When** the user selects a palette color, **Then** the note card background
   changes, the change is saved, and the modified time is updated.
2. **Given** the color picker, **When** it is opened, **Then** it offers exactly the ten named
   palette colors with visible names, an accessible selected state, and text that meets AA
   contrast.
3. **Given** the main, label, archive, or trash view, **When** the user selects a color filter,
   **Then** only notes of that color in the current scope are shown.
4. **Given** a color filter and a search query, **When** both are active, **Then** results satisfy
   both.
5. **Given** an active color filter, **When** the user navigates to another view, **Then** the
   color filter is cleared.

---

### User Story 10 - Export all data as a backup (Priority: P3)

A user downloads a single JSON file containing all notes and labels so their data is not trapped in
one browser profile.

**Why this priority**: Local-first ownership requires a portable copy. Export is low-complexity and
directly supports the constitution's data-ownership principle.

**Independent Test**: Create notes in active, archived, and trashed states plus a label, export,
and verify the downloaded file parses as JSON and contains every record with a schema version.

**Acceptance Scenarios**:

1. **Given** at least one note, **When** the user chooses "Export data", **Then** a JSON file is
   downloaded containing a schema version, export timestamp, all notes in all states, and all
   labels.
2. **Given** no notes, **When** the user exports, **Then** a valid JSON file with empty note and
   label arrays is downloaded.
3. **Given** an export completes, **When** the download starts, **Then** a non-blocking confirmation
   is announced and no note content is sent anywhere except the local download.
4. **Given** the downloaded file, **When** it is inspected, **Then** note content is present as
   plain text and the file is valid JSON.

---

### User Story 11 - Understand empty and error states (Priority: P3)

A user always sees a clear message and a next step when a view has no notes, a search has no
results, storage is full, or saved data cannot be read.

**Why this priority**: Clear empty and error states prevent users from mistaking "nothing here" for
a broken app and are required for a trustworthy local-first experience.

**Independent Test**: Visit each view with no data, search for an impossible string, simulate a
storage failure, and confirm each message and action is present and keyboard operable.

**Acceptance Scenarios**:

1. **Given** no active notes, **When** the main view opens, **Then** a message states there are no
   notes yet and offers an action that focuses the composer.
2. **Given** no archived notes, **When** Archive opens, **Then** a message states there are no
   archived notes and offers a link back to the main view.
3. **Given** no trashed notes, **When** Trash opens, **Then** a message states the trash is empty
   and the Empty trash action is disabled.
4. **Given** a label with no active notes, **When** its view opens, **Then** a message states there
   are no notes with that label and offers a way back to all notes.
5. **Given** a search with no matches, **When** results are shown, **Then** the message names the
   query and scope and offers "Clear search".
6. **Given** storage rejects a write, **When** the failure occurs, **Then** the user sees the cause
   (storage is full or unavailable), guidance to free space or export and remove notes, and their
   unsaved text remains in the editor.
7. **Given** saved data cannot be read, **When** the app starts, **Then** a recovery message is
   shown, data is not silently erased, and resetting local data requires explicit confirmation.

---

### Edge Cases

- **Whitespace-only note**: A note whose title and content are both whitespace is treated as empty
  and cannot be saved; an existing note cannot be edited into this state.
- **Maximum lengths**: See FR-014 for the normative 200-character title and 20,000-character content
  limits; inputs show a visible limit message and never silently truncate stored data.
- **Long unbroken text**: Content with no spaces wraps within the card and editor without causing
  horizontal scrolling of the page at 320 CSS pixels.
- **Unicode and case**: Search uses case-insensitive substring matching on the stored text; case
  folding follows the browser's standard lowercasing. Emoji and non-Latin text are stored and
  displayed unchanged.
- **Search markup characters**: Queries containing `<`, `>`, quotes, or HTML-like text are matched
  and displayed as literal text, never interpreted as markup.
- **Reload during editing**: Autosave runs within 500 ms of a typing pause; if the page is reloaded
  before the "Saved" indicator appears, the most recent keystrokes may be lost. The loss window is
  bounded by the 500 ms debounce and is documented in the interface help.
- **Two tabs open**: There is no live cross-tab synchronization. The last write to a note wins by
  modified time; the other tab reflects the change after its next reload or view refresh.
- **Label deleted while filtering**: If the label currently used as a filter is deleted, the app
  returns to the main view, clears the filter, and announces that the label was deleted.
- **Trashed note while searching**: Moving a note to Trash removes it from active or archive search
  results immediately; it appears in Trash search results.
- **Empty trash with zero notes**: The action is disabled and no confirmation opens.
- **Storage disabled**: If browser storage is unavailable (for example, a restricted private
  mode), the app shows a blocking, actionable message instead of appearing to save.
- **Corrupt stored data**: Unreadable saved data produces a recovery state; the app does not
  overwrite or clear it without an explicit destructive confirmation.
- **Clock changes**: Ordering uses stored modified timestamps with note identifier ascending as the
  tie-breaker, so equal or out-of-order timestamps still produce a deterministic list.
- **Session cleared externally**: If the session flag is removed while notes remain, the next load
  shows the login view; notes are not deleted.
- **Inline editor and navigation**: If the user navigates away while a valid inline editor is open,
  the editor saves and collapses before the destination view is shown; an editor left in the invalid
  empty state follows the discard confirmation rule in FR-017.
- **Opening another note while editing**: Activating a second note saves and collapses the open
  inline editor before expanding the new one when that editor is valid; otherwise the discard
  confirmation rule applies, so at most one editor is open at a time.

## Requirements *(mandatory)*

### Functional Requirements

**Authentication & Session**

- **FR-001**: The system MUST show only the login view to an unauthenticated user and MUST NOT
  render note or label content in the document before authentication succeeds.
- **FR-002**: The system MUST authenticate against the seeded credentials with exact, case-sensitive
  username `admin` and password `Admin.123`.
- **FR-003**: The system MUST reject any other credential combination with one generic visible error
  that does not reveal which field was wrong, clear the password field, and return focus to the
  username field.
- **FR-004**: An authenticated session MUST survive page reloads and browser restarts until the user
  logs out. This persistence choice is deliberate and is documented under Assumptions.
- **FR-005**: Logout MUST end the session, clear the authentication state, show the login view, and
  prevent browser Back or Forward navigation from displaying note content.
- **FR-006**: Direct requests for any internal view while unauthenticated MUST show the login view;
  after successful sign-in the user lands on the main notes view.
- **FR-007**: Every note, label, search, and export capability MUST require an authenticated session.
- **FR-008**: The login form MUST submit on Enter, expose labelled username and password fields, and
  announce errors through an assertive live region.

**Capture**

- **FR-009**: The main view MUST present a collapsed quick-capture composer that expands on
  activation to reveal title, content, color, label, Save, and Close controls.
- **FR-010**: A new note MUST be created with the provided title (optional), content, selected
  palette color (default white), no labels unless the user selected labels in the composer, and the
  state active, unpinned, untrashed.
- **FR-011**: A note MUST be saveable when its trimmed title or trimmed content is non-empty; a note
  with both empty MUST NOT be created.
- **FR-012**: A successful create MUST place the note at the top of the Others section, announce
  "Note saved", reset and collapse the composer, and return focus to the composer trigger.
- **FR-013**: Closing the composer with a non-empty unsaved draft MUST require confirmation; closing
  an empty composer MUST NOT prompt.
- **FR-014**: Title input MUST be limited to 200 characters and content to 20,000 characters, with a
  visible message when the limit is reached and no silent truncation of stored data.

**Edit & Persistence**

- **FR-015**: Activating a note card MUST expand that card in place into an editor containing its
  title, content, color, and labels, with Save state, Close, pin or unpin, archive or unarchive, and
  move-to-trash actions appropriate to its state; the rest of the list MUST remain visible and
  scrollable, and closing the editor MUST collapse it back to a card and return focus to that card.
- **FR-016**: Edits MUST autosave after 500 ms without typing and on editor close, and MUST show a
  visible "Saving…" then "Saved" status without blocking input or stealing focus.
- **FR-017**: An edit that would leave both title and content empty MUST be blocked with an inline
  message and MUST NOT overwrite the stored note; closing the editor in this invalid state MUST
  require confirmation before discarding the changes.
- **FR-018**: Every successful note mutation MUST update the note's modified timestamp and reorder
  it accordingly.
- **FR-019**: A failed save MUST preserve the unsaved text in the editor, show an actionable error,
  and MUST NOT leave a partially written note.
- **FR-020**: Saved title, content, color, labels, pin, archive, and trash states MUST persist across
  reload and browser restart.

**Pin & Ordering**

- **FR-021**: An active note MUST offer pin and unpin actions; a pinned note MUST appear in a
  Pinned section above the Others section.
- **FR-022**: Notes MUST be ordered by pinned status first, then modified time descending, then
  note identifier ascending, in the main and label views.
- **FR-023**: The Pinned section MUST be omitted when no notes in the current scope are pinned.
- **FR-024**: Archived and trashed notes MUST NOT expose pin controls and MUST have a false pin
  flag.

**Archive**

- **FR-025**: A non-trashed, non-archived note MUST offer Archive; archiving MUST set archived true,
  clear pin, update the modified time, and remove the note from the main and label views.
- **FR-026**: The Archive view MUST show only notes with archived true and trashed false, ordered by
  modified time descending with identifier ascending as tie-breaker, without a Pinned section.
- **FR-027**: An archived note MUST offer Unarchive; unarchiving MUST return it to the top of the
  Others section with no pin.
- **FR-028**: Archived notes MUST remain editable, and edits MUST preserve their archived state.
- **FR-029**: Archive and unarchive MUST NOT require confirmation because they are reversible and
  non-destructive.

**Trash**

- **FR-030**: Moving a non-trashed note to Trash MUST require a confirmation that names the note and
  states that it can be restored from Trash.
- **FR-031**: Moving to Trash MUST set trashed true, clear pin, preserve the archived origin, update
  the modified time, and remove the note from the main, label, and archive views.
- **FR-032**: The Trash view MUST show only notes with trashed true, ordered by modified time
  descending, with content read-only and only Restore, Delete forever, and Empty trash actions.
- **FR-033**: Restoring a trashed note MUST set trashed false, keep pin false, and return the note to
  Archive if its archived origin is true, otherwise to the top of Others; restore MUST NOT require
  confirmation.
- **FR-034**: Permanent deletion MUST be available only for trashed notes, MUST require a
  confirmation that names the note and states the action cannot be undone, and MUST remove the
  record completely.
- **FR-035**: Empty trash MUST require a confirmation stating the number of affected notes and that
  the action cannot be undone; it MUST remove all trashed notes and MUST NOT remove labels.
- **FR-036**: Trashed notes MUST NOT be purged automatically; they remain until individually deleted
  or the trash is emptied.
- **FR-037**: Trashed notes MUST be excluded from the main, label, and archive views and from their
  search results.

**Labels**

- **FR-038**: A user MUST be able to create a label whose trimmed name is 1–50 characters and unique
  among labels ignoring case; empty, whitespace-only, over-length, and duplicate names MUST be
  rejected with a visible error.
- **FR-039**: Renaming a label MUST validate the same rules; every assigned note MUST display the
  new name without a note record rewrite, modified-time change, or lost assignment.
- **FR-040**: Deleting a label MUST require confirmation stating how many notes will lose it; on
  confirmation the label MUST be removed from all notes and the notes MUST be retained.
- **FR-041**: A note editor MUST allow assigning and unassigning multiple labels, and assignments
  MUST persist across reload.
- **FR-042**: The navigation MUST list all labels alphabetically; selecting one MUST open a label
  view containing only active notes with that label, with matching pinned notes in a Pinned section.
- **FR-043**: A label with no matching active notes MUST show the defined label empty state.

**Search & Filters**

- **FR-044**: An authenticated view MUST expose a search field that filters as the user types
  without requiring form submission.
- **FR-045**: Search MUST match a case-insensitive substring of the note title or content using the
  trimmed query; an empty or whitespace-only query MUST apply no search filtering.
- **FR-046**: Search MUST be scoped to the current view: active notes in Main and Label views,
  archived notes in Archive, and trashed notes in Trash.
- **FR-047**: Search MUST combine with the active label (in a label view) and the active color
  filter, and results MUST satisfy all active conditions.
- **FR-048**: A search with no matches MUST show an empty state naming the query and scope and MUST
  offer a Clear search action.
- **FR-049**: Clearing search MUST restore the unfiltered current view; navigating to another view
  MUST clear the search query and the color filter.
- **FR-050**: A single-select color filter MUST be available in the main, label, archive, and trash
  views, with an "All colors" option that clears it.

**Color**

- **FR-051**: Notes MUST support exactly the ten named palette colors defined in this specification,
  with white as the default; custom colors are not supported.
- **FR-052**: Applying a color MUST update the note background, update its modified time, and
  persist across reload.
- **FR-053**: The color picker MUST present named swatches as accessible controls with a selected
  state that is not conveyed by color alone.

**Views & Navigation**

- **FR-054**: Authenticated navigation MUST provide Main, Archive, Trash, and every label, and MUST
  indicate the current view.
- **FR-055**: Each view MUST have a unique heading, a defined empty state, and a visible way back to
  the main view where applicable.
- **FR-056**: Reloading an authenticated session MUST open the main view with search and color
  filters cleared.
- **FR-057**: Browser Back and Forward MUST never display note content without an active session and
  MUST NOT leave the interface in a state that contradicts the visible view.

**Storage & Recovery**

- **FR-058**: All notes, labels, and the session flag MUST persist in browser-local storage across
  reloads and browser restarts, with no server component.
- **FR-059**: Note data MUST use browser-local storage sized for the dataset: local storage while
  the serialized dataset is below 1 MB and fewer than 500 notes, and indexed browser storage above
  either threshold, with a versioned and idempotent migration between them.
- **FR-060**: A storage quota or availability failure MUST show an actionable error, preserve any
  unsaved editor text, and MUST NOT silently discard data.
- **FR-061**: No note or label content, and no derived note metadata, MUST be transmitted over the
  network; the app MUST make zero third-party requests at runtime.
- **FR-062**: Unreadable or corrupt stored data MUST produce a recovery state that does not
  overwrite data automatically; resetting local data MUST require explicit destructive confirmation.
- **FR-063**: If browser storage is entirely unavailable, the app MUST show a blocking explanation
  with recovery guidance rather than appearing to save.

**Feedback & Confirmation**

- **FR-064**: The following actions MUST require confirmation: move note to trash, permanently
  delete a note, empty trash, delete a label, discard a non-empty draft, and reset local data after
  corruption.
- **FR-065**: Every successful save, including create, edit, color, label assignment, pin, archive,
  restore, and label rename, MUST produce visible non-blocking feedback announced through a polite
  live region.
- **FR-066**: Every error MUST state the cause and a next step in plain language and MUST remain
  visible until resolved or dismissed.

**Export**

- **FR-067**: A user MUST be able to export all notes and labels as one JSON file containing a
  schema version, export timestamp, every note in every state, and every label.
- **FR-068**: Export MUST work with zero notes, producing empty arrays, and MUST announce completion
  without blocking the interface.
- **FR-069**: Export MUST write only to a local download and MUST NOT transmit data to any server.

### Non-Functional Requirements

- **NFR-001**: All text, icons, controls, and focus indicators MUST meet WCAG 2.1 AA contrast: at
  least 4.5:1 for normal text and 3:1 for large text, graphical controls, and focus rings.
- **NFR-002**: Every flow in this specification MUST be completable with a keyboard alone, including
  login, create, edit, pin, archive, trash, restore, label management, search, filters, and export.
- **NFR-003**: Focus MUST be visible at all times, MUST follow DOM order, and MUST return to the
  triggering control when a dialog or editor closes, or to the expanded note card when an inline
  editor collapses. Positive tabindex values are forbidden.
- **NFR-004**: The interface MUST use semantic HTML, programmatic labels for every input, native
  buttons and links for actions, and ARIA only where native semantics are insufficient.
- **NFR-005**: With JavaScript disabled, the app MUST render a readable shell and a `<noscript>`
  notice explaining that sign-in and note management require JavaScript; it MUST NOT render a blank
  page or dead controls that appear usable.
- **NFR-006**: The interface MUST remain usable at 200% zoom and at a 320 CSS pixel viewport width
  without horizontal scrolling of body content, and MUST honor `prefers-reduced-motion`.
- **NFR-007**: Shipped unminified JavaScript MUST remain under 50 KB, CSS under 20 KB, and the HTML
  entry document under 10 KB, per the constitution.
- **NFR-008**: The app MUST make zero third-party network requests at runtime and MUST NOT load
  external fonts, scripts, styles, or analytics.
- **NFR-009**: First meaningful paint MUST occur without layout shift, and the app shell MUST NOT
  wait on stored data to paint.
- **NFR-010**: Search results for 1,000 notes MUST appear within 300 ms of the final keystroke when
  measured on the Performance baseline.
- **NFR-011**: Critical note logic (create, read, update, delete, serialization, validation, search
  filtering, ordering) MUST be isolated so it can be verified by framework-free checks, and every
  user-facing feature MUST ship with documented manual smoke-test steps.
- **NFR-012**: The interface language MUST be English, with plain-text note content only; no rich
  text, images, or attachments are rendered or stored.

### Persistence & Storage Constraints

The constitution requires an explicit, documented storage choice. This specification adopts:

- **Primary store**: `localStorage` for datasets below 1 MB serialized and fewer than 500 notes,
  matching the constitution's default.
- **Escalation store**: `IndexedDB` above either threshold, with an idempotent, versioned migration
  that preserves every note, label, and state flag.
- **Session flag**: stored locally so the session survives reload and browser restart until logout.
- **Export format**: JSON with a schema version; Markdown export is optional and not required.
- **Import**: not part of this release; when added it MUST use plain JSON or Markdown per the
  constitution.

### Security Note

The seeded credential `admin` / `Admin.123` is a demo convenience, not real authentication. It is
explicitly permitted by the constitution v1.1.0 demo credential allowance. It is present in
client-side code, the check runs entirely in the browser, and anyone with access to the browser
profile or developer tools can read the locally stored notes. Notes are not encrypted at
rest. This release MUST NOT be used for sensitive information, and the interface MUST document this
limitation where account or session behavior is explained. Real authentication requires a server
component and a constitution amendment for server-backed data.

### Key Entities

- **Note**: A personal note. Attributes: identifier, title (0–200 characters), content (0–20,000
  characters), color (one of ten palette identifiers), pinned (boolean), archived (boolean),
  trashed (boolean), labels (list of label identifiers), created timestamp, modified timestamp.
  Invariants: trashed implies not pinned; pinned implies not archived and not trashed; modified
  timestamp is at or after created timestamp.
- **Label**: A reusable note category. Attributes: identifier, name (1–50 trimmed characters,
  unique ignoring case), created timestamp. A label may be assigned to many notes; deleting it
  removes the association but not the notes.
- **Session**: The local authenticated state. Attributes: authenticated (boolean), established
  timestamp. Ends only on explicit logout or when local session data is cleared.
- **Palette color**: A fixed named value (default, red, orange, yellow, green, teal, blue, purple,
  pink, gray) with a defined background and a single accessible text color.

## Note Lifecycle & Visibility

### State Definitions

| State | trashed | archived | pinned | Visible in |
|-------|---------|----------|--------|------------|
| Active | false | false | false | Main > Others; label views |
| Pinned | false | false | true | Main > Pinned; label views > Pinned |
| Archived | false | true | false | Archive only |
| Trashed (from active) | true | false | false | Trash only |
| Trashed (from archive) | true | true | false | Trash only |

### State Invariants

1. `trashed = true` implies `pinned = false`.
2. `pinned = true` implies `archived = false` and `trashed = false`.
3. `archived = true` with `trashed = true` is valid and records the note's restore destination.
4. Label assignments and content are preserved across every state transition except permanent
   deletion.
5. Trashed notes are read-only; editing requires restoring first.
6. No other combinations are valid; any stored combination that violates these rules is normalized
   to the nearest valid state on read, with the normalization reported in the recovery log.

### Transition Table

| From | Action | To | Side effects |
|------|--------|----|--------------|
| (none) | Create | Active | Defaults applied; modified time set |
| Active | Pin | Pinned | pinned = true; modified time updated |
| Pinned | Unpin | Active | pinned = false; modified time updated |
| Active or Pinned | Archive | Archived | archived = true; pinned = false; modified time updated |
| Archived | Unarchive | Active | archived = false; pinned = false; modified time updated |
| Active or Pinned | Move to trash | Trashed (archived = false) | trashed = true; pinned = false; archived = false; modified time updated |
| Archived | Move to trash | Trashed (archived = true) | trashed = true; pinned = false; archived preserved; modified time updated |
| Trashed (archived = false) | Restore | Active | trashed = false; pinned = false; modified time updated |
| Trashed (archived = true) | Restore | Archived | trashed = false; pinned = false; modified time updated |
| Trashed | Delete forever | Deleted | Record removed permanently |
| Trashed (any) | Empty trash | Deleted | All trashed records removed permanently |
| Active, Pinned, or Archived | Edit fields | Unchanged state | modified time updated; archived notes stay archived |

No other transitions are permitted. In particular, a trashed note cannot be pinned or archived
directly, and an archived note cannot be pinned without first being unarchived.

### Visibility Matrix

| View | Inclusion rule | Sections | Ordering |
|------|----------------|----------|----------|
| Main | trashed = false AND archived = false | Pinned (pinned = true), Others (pinned = false) | Pinned first; modified time descending; identifier ascending |
| Label | Main rule AND label assigned | Pinned, Others | Same as Main |
| Archive | trashed = false AND archived = true | Single list | Modified time descending; identifier ascending |
| Trash | trashed = true | Single list | Modified time descending; identifier ascending |
| Search results | Current view rule AND query matches AND color filter matches | Inherits the current view's sections | Inherits the current view's ordering |
| Login | No note data | None | Not applicable |

Note state is selected through navigation (Main, Archive, Trash), not through a separate state
filter control. This prevents contradictory combinations such as "archived" and "trash" at once.

### Search and Filter Composition

The effective result set for any view is computed in this order:

1. Start with the current view scope: active, archived, trashed, or active plus a specific label.
2. Apply the color filter when one is selected.
3. Apply the trimmed query when it is non-empty, matching title or content case-insensitively.
4. Partition by pinned status where the view defines a Pinned section.
5. Sort each section by modified time descending, then identifier ascending.

Clearing the query removes only the query condition. Navigating to another view resets the query
and the color filter.

## Views & Navigation

| View | Purpose | Entry | Exit | Empty state |
|------|---------|-------|------|-------------|
| Login | Gate access to all note data | App load with no session; logout; any direct request while signed out | Successful sign-in goes to Main | Not applicable; invalid credentials show "Invalid username or password" |
| Main | Show active notes with pinned notes first | Default after sign-in; navigation; unarchive, restore, or unassign last label | Open a label, Archive, Trash, search, logout; opening a note expands it inline without leaving Main | "No notes yet" with an action that focuses the composer |
| Label | Show active notes for one label | Select a label in navigation | Main, Archive, Trash, another label, search, logout | "No notes with this label" with a link to all notes |
| Archive | Show archived notes | Archive action on a note; navigation | Main, Trash, a label, search, logout | "No archived notes" with a link to Main |
| Trash | Show trashed notes and deletion actions | Move to trash; navigation | Restore, permanent delete, empty trash, Main, Archive, search, logout | "Trash is empty"; Empty trash is disabled |
| Search results | Show matches within the current scope | Type a non-empty query in any authenticated view | Clear search, Escape, navigate to another view, logout | "No notes match \"{query}\" in {scope}" with Clear search |

Navigation MUST indicate the current view visually and programmatically. On reload, the app opens
Main with search and color filters cleared. The login view MUST NOT expose navigation to note views.

## Default Color Palette

All note text uses `#202124`. Contrast ratios below are measured against that text color and all
meet or exceed WCAG 2.1 AA (4.5:1) with margin.

| Name | Identifier | Background | Text | Contrast |
|------|------------|------------|------|----------|
| Default white | `default` | `#FFFFFF` | `#202124` | 16.10:1 |
| Red | `red` | `#F28B82` | `#202124` | 6.74:1 |
| Orange | `orange` | `#FBBC04` | `#202124` | 9.43:1 |
| Yellow | `yellow` | `#FFF475` | `#202124` | 14.14:1 |
| Green | `green` | `#CCFF90` | `#202124` | 14.01:1 |
| Teal | `teal` | `#A7FFEB` | `#202124` | 13.91:1 |
| Blue | `blue` | `#CBF0F8` | `#202124` | 13.31:1 |
| Purple | `purple` | `#D7AEFB` | `#202124` | 8.69:1 |
| Pink | `pink` | `#FDCFE8` | `#202124` | 11.70:1 |
| Gray | `gray` | `#E8EAED` | `#202124` | 13.36:1 |

The focus indicator is a 2 CSS pixel `#202124` outline with a 2 CSS pixel offset; its minimum
contrast against any palette background is 6.74:1. Palette choices MUST NOT be conveyed by color
alone: each swatch has a visible name and a selected checkmark or equivalent non-color indicator.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of create, edit, color, label assignment, pin, archive, trash, restore, and
  label-rename operations remain visible after a page reload once the "Saved" indicator appears.
- **SC-002**: 100% of the acceptance scenarios in User Stories 1–11 pass in a single browser
  session, and each story passes independently when tested on its own.
- **SC-003**: Invalid credentials are rejected 100% of the time across 20 attempts covering wrong
  username, wrong password, empty fields, and case variations; no attempt displays note data.
- **SC-004**: A keyboard-only user completes sign-in, create, edit, pin, archive, trash, restore,
  label creation and assignment, label filtering, search, color filtering, and export with zero
  pointer interactions.
- **SC-005**: An automated or manual contrast audit of the palette, body text, controls, and focus
  indicators reports zero WCAG 2.1 AA failures.
- **SC-006**: The shipped payload measures under 50 KB of unminified JavaScript, under 20 KB of
  CSS, and under 10 KB of HTML, with zero third-party runtime requests.
- **SC-007**: On the Performance baseline with a cold cache, the app shell paints with no layout
  shift and the main view is interactive within 2 seconds.
- **SC-008**: On the Performance baseline, search over 1,000 notes returns results within 300 ms of
  the final keystroke.
- **SC-009**: A network log during a full CRUD, search, label, and export session shows zero
  requests carrying note or label content.
- **SC-010**: 100% of destructive actions present a confirmation before changing data; cancelling
  every confirmation leaves all data unchanged.
- **SC-011**: All defined empty states (Main, Label, Archive, Trash, and Search) and the login error
  state display their specified message and next action.
- **SC-012**: A simulated storage-quota failure produces an actionable message and preserves 100%
  of unsaved editor text.

## Assumptions

- **Single user, single device**: One person uses one browser profile on one device. There is no
  multi-device, multi-user, or cross-browser synchronization.
- **Session persistence choice**: The session persists across reloads and browser restarts until
  logout. This is chosen because quick-note is a personal, local-only tool where repeated sign-in
  adds friction without adding real protection; the login gate is a demo boundary, not a security
  control. The trade-off is that anyone with access to the unlocked browser profile can open the
  app; logout is the explicit way to end the session.
- **Seeded account**: The credential is fixed at `admin` / `Admin.123`, compared exactly and
  case-sensitively. There is no registration, recovery, or account management.
- **Reload destination**: After a reload, the app opens Main with search and color filters cleared;
  the last viewed label, archive, or trash view is not restored.
- **State selection**: Note state is chosen through navigation (Main, Archive, Trash) rather than a
  separate state dropdown, so a view can never combine contradictory states.
- **Plain text**: Notes are plain text with line breaks. URLs are not auto-linked, and Markdown is
  not rendered.
- **Timestamps**: Stored as UTC ISO 8601 strings. No timestamp is displayed in the interface;
  ordering uses the stored value with note identifier ascending as the tie-breaker.
- **Modified time**: The user-facing term "modified time" means the stored `Note.updatedAt` field.
- **Performance baseline**: Timing claims are measured over localhost with browser cache disabled
  on a reference laptop (4 physical cores, 8 GB RAM, SSD, current Chrome or Firefox). A cold cache
  means no prior load of the app in that browser profile.
- **Note volume**: The expected dataset is up to 1,000 notes; performance targets are set at that
  size. Storage thresholds and migration follow the constitution.
- **Search behavior**: Matching is plain case-insensitive substring matching over title and content;
  there is no fuzzy matching, stemming, tokenization, or diacritic normalization.
- **Import deferred**: Import is not part of this release. Export is included so users can take
  their data out; import will follow the constitution's JSON or Markdown requirement when added.
- **Multi-tab behavior**: Tabs do not synchronize live. The last write to a note wins, and other
  tabs see it after reload or view refresh.
- **Browser baseline**: Current and previous major versions of Chrome, Firefox, Safari, and Edge,
  plus Safari on iOS 16 and later, per the constitution.
- **Language**: The interface is English only.
- **Deployment**: The app is served as static files from a local or hosted static origin; opening
  the files directly from the filesystem is not supported because native modules require HTTP.

## Out of Scope

- Multi-user accounts, sharing, collaboration, and permissions.
- Server-side sync, accounts, or any transmission of note content.
- Rich text, Markdown rendering, images, attachments, and reminders.
- Registration, password reset, and account management.
- Data import (deferred; export is included).
- Custom colors, themes, or user-defined palettes.
- Note version history, undo history beyond confirmation dialogs, and bulk selection.
- Drag-and-drop reordering or manual sort order.
- Trash auto-expiry or retention policies.
- Offline installability, service workers, and push notifications.
- Internationalization and localization.
- Real authentication or encryption at rest.
