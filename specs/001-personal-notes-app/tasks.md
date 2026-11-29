# Tasks: quick-note Personal Notes

**Input**: Design documents from `/specs/001-personal-notes-app/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/, and `.specify/memory/constitution.md`.

**Tests**: Included because spec NFR-011 and constitution Principle VI explicitly require framework-free checks and documented smoke tests. Test tasks use only `tests/` and no test framework.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Static web app**: `index.html`, `css/`, `js/`, `tests/`, and `docs/` at repository root
- **Feature documentation**: `specs/001-personal-notes-app/`
- **Native modules**: `js/**/*.mjs`; no build output, no `node_modules/`, no CDN references
- **Tests**: `tests/` is excluded from the shipped JavaScript payload

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Create directory structure per plan.md: `css/`, `js/`, `js/storage/`, `js/domain/`, `js/ui/`, `tests/`, `docs/`
- [X] T002 Create `index.html` static shell with CSP meta, top bar, visible `#app-root`, static `#boot` panel, `<noscript>` notice, external module script, and `<template>` elements per `contracts/ui-contract.md`
- [X] T003 [P] Create `css/styles.css` with `:root` token table (palette, spacing, radii, shadows, type), minimal reset, boot-panel, skip-link, focus-ring, and responsive rules per `research.md` R-010
- [X] T004 [P] Create `docs/README.md` with static-host run instructions, demo-auth caveat, and autosave help text
- [X] T005 [P] Create framework-free test runner files `tests/index.html`, `tests/run.mjs`, `tests/browser.mjs`, and `tests/assert.mjs` per `research.md` R-011

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T006 [P] Implement `js/config.mjs` constants (`SCHEMA_VERSION`, `PALETTE`, `COLOR_IDS`, `LIMITS`, `STORAGE`, `TIMING`) per `contracts/module-api.md`
- [X] T007 [P] Implement `js/errors.mjs` typed error classes (`AppError`, `ValidationError`, `QuotaError`, `StorageUnavailableError`, `CorruptDataError`, `UnsupportedSchemaError`, `MigrationError`, `SessionError`) per `contracts/module-api.md`
- [X] T008 [P] Implement `js/id.mjs` `createId()` with `crypto.randomUUID`, `crypto.getRandomValues`, and timestamp-random fallback per `research.md` R-013
- [X] T009 Implement `js/domain/validation.mjs` with `trimText`, `isValidColor`, `validateNoteInput`, and `validateLabelName` citing `data-model.md#Note.title`, `data-model.md#Note.content`, `data-model.md#Note.color`, `data-model.md#Note.labelIds`, and `data-model.md#Label.name`
- [X] T010 [P] Implement `js/domain/notes.mjs` pure CRUD and state transitions citing `data-model.md#Note.id`, `data-model.md#Note.title`, `data-model.md#Note.content`, `data-model.md#Note.color`, `data-model.md#Note.pinned`, `data-model.md#Note.archived`, `data-model.md#Note.trashed`, `data-model.md#Note.labelIds`, `data-model.md#Note.createdAt`, and `data-model.md#Note.updatedAt`
- [X] T011 [P] Implement `js/domain/labels.mjs` pure create/rename/delete/assign operations citing `data-model.md#Label.id`, `data-model.md#Label.name`, `data-model.md#Label.createdAt`, and `data-model.md#Note.labelIds`
- [X] T012 [P] Implement `js/domain/search.mjs` scope/color/query composition, partition, and deterministic ordering citing `data-model.md#Note.title`, `data-model.md#Note.content`, `data-model.md#Note.color`, `data-model.md#Note.pinned`, `data-model.md#Note.updatedAt`, and `data-model.md#Note.id`
- [X] T013 Implement `js/domain/state.mjs` empty state, serialization, deserialization, migration, normalization, escalation check, and byte length citing `data-model.md#PersistedState.schemaVersion`, `data-model.md#PersistedState.notes`, `data-model.md#PersistedState.labels`, `data-model.md#Note.id`, `data-model.md#Note.title`, `data-model.md#Note.content`, `data-model.md#Note.color`, `data-model.md#Note.pinned`, `data-model.md#Note.archived`, `data-model.md#Note.trashed`, `data-model.md#Note.labelIds`, `data-model.md#Note.createdAt`, `data-model.md#Note.updatedAt`, `data-model.md#Label.id`, `data-model.md#Label.name`, and `data-model.md#Label.createdAt`
- [X] T014 [P] Implement `js/storage/local.mjs` adapter with quota and availability error mapping per `contracts/storage-schema.md`
- [X] T015 [P] Implement `js/storage/idb.mjs` adapter with commit-confirmed writes per `contracts/module-api.md`
- [X] T016 Implement `js/storage/index.mjs` facade with backend selection, verified one-way escalation, clear, and error mapping per `research.md` R-004/R-005 and `contracts/storage-schema.md`
- [X] T017 Implement `js/store.mjs` single state owner, serialized action queue, persist-before-commit, injectable clock/id, and all store actions per `contracts/module-api.md`
- [X] T018 [P] Implement `js/ui/dom.mjs` helpers (`el`, `clear`, `setText`, `focusSoon`, `restoreFocus`) using `textContent` only per `contracts/module-api.md`
- [X] T019 [P] Implement `js/ui/render.mjs` shell renderer skeleton (login/app views, view heading, color filter slot, note list slot, status/error regions) per `contracts/ui-contract.md`
- [X] T020 [P] Implement `js/ui/dialogs.mjs` native `<dialog>` confirm and label-manager shells citing `data-model.md#UiState.dialog` and `contracts/ui-contract.md`
- [X] T021 [P] Implement `js/ui/cards.mjs` keyed note-card cache with in-place text/attribute updates and `insertBefore` reordering per `research.md` R-003
- [X] T022 [P] Implement `js/ui/navigation.mjs` Main/Archive/Trash nav, label list container, and color filter bar skeleton per `contracts/ui-contract.md`
- [X] T023 [P] Implement `js/events.mjs` delegated `click`, `submit`, `input`, `change`, and `keydown` wiring to controller methods per `contracts/module-api.md`
- [X] T024 [P] Write foundational pure-function checks in `tests/notes.test.mjs`, `tests/labels.test.mjs`, `tests/search.test.mjs`, and `tests/state.test.mjs` with at least one happy-path and one edge-case check per exported function
- [X] T025 [P] Write `tests/store.test.mjs` with fake storage, fixed clock, deterministic IDs, and a persistence-failure case

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Sign in to private notes (Priority: P1) 🎯 MVP

**Goal**: Gate all note content behind the seeded local account and persist the session across reloads and browser restarts until logout.

**Independent Test**: Clear all site data, open the app, attempt invalid and valid credentials, reload, and log out. Confirms the gate, error handling, persistence choice, and logout behavior without requiring any note features.

### Tests for User Story 1

- [X] T026 [P] [US1] Write `tests/auth.test.mjs` for `validateCredentials` and `createAuth` with fake session storage, including the 20-attempt rejection matrix (wrong username, wrong password, empty fields, case variants) required by SC-003, citing `data-model.md#Session.authenticated` and `data-model.md#Session.establishedAt`

### Implementation for User Story 1

- [X] T027 [P] [US1] Implement `js/auth.mjs` exact credential check, session read/write/remove, and malformed-session handling citing `data-model.md#Session.authenticated` and `data-model.md#Session.establishedAt`
- [X] T028 [US1] Populate login form, labelled username/password fields, demo warning, and `#login-error` in `index.html` per `contracts/ui-contract.md`
- [X] T029 [US1] Implement `renderLogin` and invalid-credential error display in `js/ui/render.mjs`
- [X] T030 [US1] Implement auth gate boot, `#boot` replacement, login/logout controller, `pageshow` session recheck, and default Main view state in `js/app.mjs` citing `data-model.md#ViewState.name`
- [X] T031 [US1] Wire login submit, Enter key, invalid-credential password clearing/focus return, and logout in `js/events.mjs`
- [X] T032 [US1] Verify S1 scenario from `quickstart.md`, including the 20-attempt invalid-credential matrix from SC-003 with no attempt displaying note data, and record result in `docs/README.md`

**Checkpoint**: User Story 1 is fully functional and testable independently

---

## Phase 4: User Story 2 - Capture a note quickly (Priority: P1)

**Goal**: Let an authenticated user create a note from a compact composer with optional title, color, and labels.

**Independent Test**: From an empty account, create one note with only content and one with only a title. Verify both appear immediately, the empty composer is rejected, and the saved state is reported to the user.

### Tests for User Story 2

- [X] T033 [P] [US2] Add capture-specific creation cases to `tests/notes.test.mjs` citing `data-model.md#Note.title`, `data-model.md#Note.content`, `data-model.md#Note.color`, `data-model.md#Note.labelIds`, and `data-model.md#Note.updatedAt`

### Implementation for User Story 2

- [X] T034 [P] [US2] Implement `js/ui/composer.mjs` collapsed trigger, expandable form, palette radio group, label checkbox group, character counters, and `isDirty` citing `data-model.md#UiState.composerOpen`, `data-model.md#Note.title`, `data-model.md#Note.content`, `data-model.md#Note.color`, and `data-model.md#Note.labelIds`
- [X] T035 [US2] Wire composer save to `store.actions.createNote` and discard confirmation through `js/app.mjs`, `js/events.mjs`, and `js/ui/dialogs.mjs` citing `data-model.md#Note.createdAt`, `data-model.md#Note.updatedAt`, and `data-model.md#UiState.dialog`
- [X] T036 [US2] Implement "Note saved" status, composer reset/collapse, and focus return to the trigger in `js/ui/composer.mjs` and `js/ui/render.mjs`
- [X] T037 [US2] Verify S2 scenario from `quickstart.md` and record result in `docs/README.md`

**Checkpoint**: User Stories 1 and 2 work independently

---

## Phase 5: User Story 3 - Edit a note and trust that it persists (Priority: P1)

**Goal**: Edit a note inline, autosave within 500 ms, persist every field, and recover safely from invalid or failed saves.

**Independent Test**: Create a note, open it inline, confirm the surrounding list stays visible, edit every editable field, wait for the saved indicator, reload, and confirm all values. Also clear both title and content to confirm the empty-note rule.

### Tests for User Story 3

- [X] T038 [P] [US3] Add edit, autosave, empty-note, reorder, and save-failure cases to `tests/notes.test.mjs` and `tests/store.test.mjs` citing `data-model.md#Note.title`, `data-model.md#Note.content`, and `data-model.md#Note.updatedAt`

### Implementation for User Story 3

- [X] T039 [P] [US3] Implement `js/ui/editor.mjs` inline editor with title/content fields, palette and label pickers, 500 ms autosave, flush on close, and focus return; editing an archived note MUST preserve its archived state (FR-028), citing `data-model.md#UiState.editingNoteId`, `data-model.md#Note.title`, `data-model.md#Note.content`, `data-model.md#Note.color`, `data-model.md#Note.labelIds`, `data-model.md#Note.archived`, and `data-model.md#Note.updatedAt`
- [X] T040 [US3] Wire editor open/close/flush and one-editor-at-a-time behavior through `js/ui/cards.mjs`, `js/app.mjs`, and `js/events.mjs` citing `data-model.md#UiState.editingNoteId`
- [X] T041 [US3] Implement invalid empty-draft blocking, discard confirmation, and unsaved-text preservation on storage failure in `js/ui/editor.mjs` and `js/ui/dialogs.mjs` citing `data-model.md#UiState.dialog` and `data-model.md#UiState.error`
- [X] T042 [US3] Add editor help text documenting the 500 ms autosave window in `js/ui/editor.mjs` and `docs/README.md`
- [X] T043 [US3] Verify S3 scenario from `quickstart.md` and record result in `docs/README.md`

**Checkpoint**: Capture, persistence, and inline editing are independently functional

---

## Phase 6: User Story 4 - Pin important notes and control ordering (Priority: P2)

**Goal**: Pin active notes into a dedicated Pinned section and unpin them when no longer important.

**Independent Test**: With three notes, pin one and verify it appears in the Pinned section above all unpinned notes; unpin it and verify it returns to the top of Others.

### Tests for User Story 4

- [X] T044 [P] [US4] Add pin/unpin and deterministic ordering cases to `tests/notes.test.mjs` citing `data-model.md#Note.pinned`, `data-model.md#Note.updatedAt`, and `data-model.md#Note.id`

### Implementation for User Story 4

- [X] T045 [US4] Wire pin/unpin actions in `js/ui/cards.mjs`, `js/ui/editor.mjs`, `js/events.mjs`, and `js/app.mjs` citing `data-model.md#Note.pinned` and `data-model.md#Note.updatedAt`
- [X] T046 [US4] Implement Pinned/Others sections and omit empty sections in `js/ui/cards.mjs` citing `data-model.md#Note.pinned`
- [X] T047 [US4] Verify S4 scenario from `quickstart.md` and record result in `docs/README.md`

**Checkpoint**: Pinning and ordering are independently functional

---

## Phase 7: User Story 5 - Archive notes without losing them (Priority: P2)

**Goal**: Archive notes out of the active view without deleting them, and restore them later.

**Independent Test**: Archive a note from the main view, verify it leaves the main view and appears in Archive, then unarchive it and verify it returns to the top of Others.

### Tests for User Story 5

- [X] T048 [P] [US5] Add archive/unarchive transition cases to `tests/notes.test.mjs` citing `data-model.md#Note.archived`, `data-model.md#Note.pinned`, and `data-model.md#Note.updatedAt`

### Implementation for User Story 5

- [X] T049 [US5] Wire archive/unarchive actions and pin clearing in `js/ui/cards.mjs`, `js/ui/editor.mjs`, `js/events.mjs`, and `js/app.mjs`; verify that edits made from the Archive view keep the note archived (FR-028), citing `data-model.md#Note.archived`, `data-model.md#Note.pinned`, and `data-model.md#Note.updatedAt`
- [X] T050 [US5] Implement Archive view, nav entry, archived-notes ordering, and archive empty state in `js/ui/navigation.mjs` and `js/ui/render.mjs`
- [X] T051 [US5] Verify S5 scenario from `quickstart.md` and record result in `docs/README.md`

**Checkpoint**: Archiving is independently functional

---

## Phase 8: User Story 6 - Trash, restore, and permanently delete (Priority: P2)

**Goal**: Move notes to Trash with confirmation, restore them to their origin, and delete permanently only after explicit confirmation.

**Independent Test**: Move a note to Trash, confirm it is absent from Main and Archive, restore it, trash it again, permanently delete it, then verify Empty Trash removes the remainder after confirmation.

### Tests for User Story 6

- [X] T052 [P] [US6] Add trash/restore/delete/empty-trash cases to `tests/notes.test.mjs` and `tests/store.test.mjs` citing `data-model.md#Note.trashed`, `data-model.md#Note.archived`, `data-model.md#Note.pinned`, and `data-model.md#Note.updatedAt`

### Implementation for User Story 6

- [X] T053 [US6] Wire trash/restore/delete/emptyTrash actions and destructive confirmations in `js/events.mjs`, `js/app.mjs`, and `js/ui/dialogs.mjs` citing `data-model.md#UiState.dialog` and `data-model.md#Note.trashed`
- [X] T054 [US6] Implement Trash view, read-only cards, and disabled Empty trash when empty in `js/ui/cards.mjs`, `js/ui/navigation.mjs`, and `js/ui/render.mjs` citing `data-model.md#Note.trashed`
- [X] T055 [US6] Add move-to-trash, delete-forever, and empty-trash confirmation copy in `js/ui/dialogs.mjs` per `contracts/ui-contract.md`, including Cancel behavior that leaves data unchanged (US6 AC1, SC-010)
- [X] T056 [US6] Verify S6 scenario from `quickstart.md`, including cancelling each destructive confirmation and confirming no data changes, and record result in `docs/README.md`

**Checkpoint**: Safe deletion lifecycle is independently functional

---

## Phase 9: User Story 7 - Organize with labels (Priority: P2)

**Goal**: Create, rename, delete, assign, and filter by labels without deleting notes.

**Independent Test**: Create two labels, assign both to a note, filter by one, rename it, and delete the other. Verify the note keeps its content and the remaining label updates everywhere.

### Tests for User Story 7

- [X] T057 [P] [US7] Add label create/rename/delete/uniqueness and assignment cases to `tests/labels.test.mjs` citing `data-model.md#Label.id`, `data-model.md#Label.name`, `data-model.md#Label.createdAt`, and `data-model.md#Note.labelIds`

### Implementation for User Story 7

- [X] T058 [US7] Wire label-manager create/rename/delete through `js/ui/dialogs.mjs`, `js/events.mjs`, and `js/app.mjs`; the delete confirmation MUST state how many notes will lose the label (FR-040), citing `data-model.md#UiState.dialog` and `data-model.md#Label.name`
- [X] T059 [US7] Implement label list, label view navigation, and active-label state in `js/ui/navigation.mjs` and `js/app.mjs` citing `data-model.md#ViewState.labelId`
- [X] T060 [US7] Implement label chips and the "+N more" chip in `js/ui/cards.mjs` citing `data-model.md#Note.labelIds`
- [X] T061 [US7] Handle active-label deletion by returning to Main, clearing query/color filter, and announcing in `js/app.mjs` citing `data-model.md#ViewState.name`, `data-model.md#ViewState.query`, and `data-model.md#ViewState.colorFilter`
- [X] T062 [US7] Verify S7 scenario from `quickstart.md`, including the affected-note count in the delete-label confirmation, and record result in `docs/README.md`

**Checkpoint**: Labels are independently functional

---

## Phase 10: User Story 8 - Search within the current scope (Priority: P2)

**Goal**: Find notes as the user types, scoped to the current view and combined with label and color filters.

**Independent Test**: Create notes with distinguishable titles and content, then search from Main, Archive, and Trash, verifying each scope only returns its own notes and that a label filter narrows results further.

### Tests for User Story 8

- [X] T063 [P] [US8] Add scoped, case-insensitive, whitespace, combined-condition, and no-match cases to `tests/search.test.mjs` citing `data-model.md#Note.title`, `data-model.md#Note.content`, `data-model.md#Note.pinned`, and `data-model.md#Note.updatedAt`

### Implementation for User Story 8

- [X] T064 [US8] Add search form, accessible label, clear button, and result container to `index.html` and `js/ui/render.mjs` citing `data-model.md#ViewState.query`
- [X] T065 [US8] Wire 120 ms debounced search input, Escape clearing, and query state in `js/events.mjs` and `js/app.mjs` citing `data-model.md#ViewState.query` and `data-model.md#ViewState.name`
- [X] T066 [US8] Compose scope, label, color, and query through `js/domain/search.mjs` and keyed rendering in `js/app.mjs` and `js/ui/cards.mjs` citing `data-model.md#Note.title`, `data-model.md#Note.content`, and `data-model.md#Note.color`
- [X] T067 [US8] Implement no-match empty state naming query and scope in `js/ui/cards.mjs` and `js/ui/render.mjs`
- [X] T068 [US8] Verify S8 scenario from `quickstart.md` and record result in `docs/README.md`

**Checkpoint**: Scoped search is independently functional

---

## Phase 11: User Story 9 - Organize and filter by color (Priority: P3)

**Goal**: Apply the fixed ten-color palette to notes and filter the current view by color.

**Independent Test**: Assign a non-default color to a note, filter the main view by that color, verify only matching notes remain, and confirm the choice survives reload.

### Tests for User Story 9

- [X] T069 [P] [US9] Add color application and color-filter cases to `tests/notes.test.mjs` and `tests/search.test.mjs` citing `data-model.md#Note.color` and `data-model.md#ViewState.colorFilter`

### Implementation for User Story 9

- [X] T070 [US9] Implement palette radio groups with visible names and non-color selected state in `js/ui/composer.mjs` and `js/ui/editor.mjs` citing `data-model.md#Note.color`
- [X] T071 [US9] Implement single-select color filter bar and "All colors" clearing in `js/ui/navigation.mjs` citing `data-model.md#ViewState.colorFilter`
- [X] T072 [US9] Wire color filter to the search pipeline and clear it on navigation in `js/events.mjs` and `js/app.mjs` citing `data-model.md#ViewState.colorFilter` and `data-model.md#ViewState.name`
- [X] T073 [US9] Add palette classes, selected indicators, and contrast-safe styling in `css/styles.css` and `js/ui/cards.mjs` citing `data-model.md#Note.color`
- [X] T074 [US9] Verify S9 scenario from `quickstart.md` and record result in `docs/README.md`

**Checkpoint**: Color assignment and filtering are independently functional

---

## Phase 12: User Story 10 - Export all data as a backup (Priority: P3)

**Goal**: Download a plain JSON backup of all notes and labels without transmitting data anywhere.

**Independent Test**: Create notes in active, archived, and trashed states plus a label, export, and verify the downloaded file parses as JSON and contains every record with a schema version.

### Tests for User Story 10

- [X] T075 [P] [US10] Write `tests/export.test.mjs` for export document and filename citing `data-model.md#ExportDocument.format`, `data-model.md#ExportDocument.schemaVersion`, `data-model.md#ExportDocument.exportedAt`, `data-model.md#ExportDocument.notes`, and `data-model.md#ExportDocument.labels`

### Implementation for User Story 10

- [X] T076 [P] [US10] Implement `js/domain/export.mjs` `buildExportDocument` and `exportFilename` citing `data-model.md#ExportDocument.format`, `data-model.md#ExportDocument.schemaVersion`, `data-model.md#ExportDocument.exportedAt`, `data-model.md#ExportDocument.notes`, and `data-model.md#ExportDocument.labels`
- [X] T077 [US10] Wire export button, local `Blob` download, and "Export ready" status in `js/app.mjs` and `js/events.mjs` citing `data-model.md#ExportDocument.notes` and `data-model.md#ExportDocument.labels`
- [X] T078 [US10] Verify S10 scenario from `quickstart.md` and record result in `docs/README.md`

**Checkpoint**: Export is independently functional

---

## Phase 13: User Story 11 - Understand empty and error states (Priority: P3)

**Goal**: Provide clear messages, next steps, and safe recovery for empty views, failed searches, storage failures, and unreadable data.

**Independent Test**: Visit each view with no data, search for an impossible string, simulate a storage failure, and confirm each message and action is present and keyboard operable.

### Tests for User Story 11

- [X] T079 [P] [US11] Add corruption, newer-schema, quota, and storage-unavailable cases to `tests/state.test.mjs` and `tests/store.test.mjs` citing `data-model.md#PersistedState.schemaVersion` and `data-model.md#UiState.error`

### Implementation for User Story 11

- [X] T080 [P] [US11] Implement all view empty states and disabled Empty trash in `js/ui/cards.mjs` and `js/ui/render.mjs` per `contracts/ui-contract.md` citing `data-model.md#UiState.status`
- [X] T081 [US11] Implement error region, recovery panel, Retry/Reset, and actionable messages in `js/ui/render.mjs` and `js/ui/dialogs.mjs` citing `data-model.md#UiState.error` and `data-model.md#UiState.dialog`
- [X] T082 [US11] Map typed errors to user-facing copy and add retry handling in `js/app.mjs` citing `data-model.md#UiState.error` and `data-model.md#UiState.status`
- [X] T083 [US11] Ensure empty/error/dialog actions are keyboard operable with correct focus restoration in `js/events.mjs` and `js/ui/dialogs.mjs`
- [X] T084 [US11] Verify S11 scenario from `quickstart.md` and record result in `docs/README.md`

**Checkpoint**: All user stories are independently functional

---

## Phase 14: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [X] T085 [P] Run `node tests/run.mjs` and browser `tests/index.html` suites, including a check that save feedback appears within 100 ms of the write completing (Principle VII), and record results in `docs/README.md`
- [X] T086 [P] Measure JS/CSS/HTML byte budgets with `find . -name '*.mjs' -not -path './tests/*' -exec cat {} + | wc -c` and `wc -c css/styles.css index.html`; record results in `docs/README.md` and the `plan.md` Budget Allocation table
- [X] T087 [P] Run keyboard, contrast, 200% zoom, 320 px, and reduced-motion accessibility audit; perform the contrast check with a ratio checker (browser DevTools color picker or WebAIM Contrast Checker) against the palette table in `spec.md` and record all ratios; fix issues in `css/styles.css` and `js/ui/*.mjs`
- [X] T088 [P] Run the 1,000-note performance check from `quickstart.md`; optimize keyed rendering in `js/ui/cards.mjs` and filtering in `js/domain/search.mjs` if needed
- [X] T089 [P] Run static safety checks (CSP, no `innerHTML`/`eval`, no third-party requests) across `index.html`, `css/`, and `js/`; fix any violations
- [X] T090 Run full `quickstart.md` validation and sign off the Definition of Done checklist in `docs/README.md`
- [X] T091 [P] Remove placeholder tokens and dead code across `index.html`, `css/`, `js/`, `tests/`, and finalize `docs/README.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-13)**: All depend on Foundational completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Phase 14)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - no dependencies on other stories
- **User Story 2 (P1)**: Can start after Foundational - integrates with US1 auth but is independently testable with a signed-in session
- **User Story 3 (P1)**: Can start after Foundational - depends on US2 for a note to edit in a manual test, but code is independently implementable
- **User Story 4 (P2)**: Can start after Foundational - integrates with US2/US3 but independently testable
- **User Story 5 (P2)**: Can start after Foundational - integrates with US2/US3/US4 but independently testable
- **User Story 6 (P2)**: Can start after Foundational - integrates with prior stories but independently testable
- **User Story 7 (P2)**: Can start after Foundational - integrates with US2/US3 but independently testable
- **User Story 8 (P2)**: Can start after Foundational - integrates with US7/US9 for combined filters but independently testable
- **User Story 9 (P3)**: Can start after Foundational - integrates with US8 but independently testable
- **User Story 10 (P3)**: Can start after Foundational - no dependencies on other stories
- **User Story 11 (P3)**: Can start after Foundational - integrates with all views but independently testable

### Within Each User Story

- Tests (where present) SHOULD be written first and confirmed failing before implementation
- Domain/state tasks precede UI wiring
- UI component tasks precede controller/event wiring
- Story verification task follows implementation
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational completes, all user stories can start in parallel (if team capacity allows)
- All test tasks for a story marked [P] can run in parallel
- Different user stories can be worked on in parallel by different team members
- Polish tasks marked [P] can run in parallel after the final story checkpoint

---

## Parallel Examples by User Story

```text
Setup:        T003, T004, T005
Foundational: T006, T007, T008, T010, T011, T012, T014, T015, T018, T019, T020, T021, T022, T023, T024, T025
US1:          T026 + T027; then T028, T029, T030, T031, T032
US2:          T033 + T034; then T035, T036, T037
US3:          T038 + T039; then T040, T041, T042, T043
US4:          T044; then T045, T046, T047
US5:          T048; then T049, T050, T051
US6:          T052; then T053, T054, T055, T056
US7:          T057; then T058, T059, T060, T061, T062
US8:          T063; then T064, T065, T066, T067, T068
US9:          T069; then T070, T071, T072, T073, T074
US10:         T075 + T076; then T077, T078
US11:         T079 + T080; then T081, T082, T083, T084
Polish:       T085, T086, T087, T088, T089, T091
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently with S1 from `quickstart.md`
5. Deploy/demo the authenticated shell if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP)
3. Add User Story 2 → Test independently → Deploy/Demo
4. Add User Story 3 → Test independently → Deploy/Demo
5. Add P2 stories (4-8) in priority order → Test each independently → Deploy/Demo
6. Add P3 stories (9-11) → Test each independently → Deploy/Demo
7. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Stories 1-3 (P1 slice)
   - Developer B: User Stories 4-8 (P2 slice)
   - Developer C: User Stories 9-11 (P3 slice)
3. Stories complete and integrate independently; each keeps its own verification task

---

## Notes

- [P] tasks = different files, no dependencies on incomplete tasks
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing where tests are present
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid vague tasks, same-file conflicts, and cross-story dependencies that break independence
- Every constrained field in `data-model.md` is cited with its exact `Entity.field` in at least one implementing task; do not duplicate or restate its canonical constraint here

---

## Phase 15: Convergence

- [X] T092 Move focus to the next card or the view heading after delete, archive, trash, and restore actions in js/app.mjs and js/ui/cards.mjs per NFR-003 / contracts/ui-contract.md (partial)
- [X] T093 Restore isAvailable() checks in js/storage/local.mjs and js/storage/idb.mjs and wire them to the blocking storage error path in js/app.mjs per FR-063 (missing)
- [X] T094 Make the note preview area open the inline editor in js/ui/cards.mjs while keeping the title button as the keyboard entry point per FR-015 / contracts/ui-contract.md (partial)
- [X] T095 Add and maintain aria-pressed on pin and unpin buttons in js/ui/cards.mjs and js/ui/editor.mjs per NFR-004 / contracts/ui-contract.md (partial)
- [X] T096 Keep the Empty trash button visible and set disabled=true when the trash is empty in js/app.mjs per US11/AC3 (partial)
- [X] T097 Gate the authenticated app shell behind a storage availability check so disabled storage shows a blocking explanation in js/app.mjs and js/ui/render.mjs per FR-063 (partial)
- [X] T098 Restore assignLabels and labelsForNote exports in js/domain/labels.mjs with happy-path and edge-case checks in tests/labels.test.mjs per plan:module-api (missing)
- [X] T099 Add a Cancel action to the label rename row that restores the original name in js/ui/dialogs.mjs per contracts/ui-contract.md (partial)
- [X] T100 Restore the PALETTE constant export in js/config.mjs per plan:module-api (missing)
- [X] T101 Restore focusSoon and restoreFocus helpers in js/ui/dom.mjs per plan:module-api (missing)

---

## Phase 16: Convergence

- [X] T102 CRITICAL: restore happy-path and edge-case checks for sortNotes and partitionNotes in tests/notes.test.mjs per Constitution VI / plan:module-api (contradicts)
- [X] T103 CRITICAL: add tests/validation.test.mjs with happy-path and edge-case checks for trimText, isValidColor and normalizeColor, and register it in tests/run.mjs and tests/browser.mjs per Constitution VI (missing)
- [X] T104 Add tests/storage.test.mjs with fake local and IndexedDB adapters covering escalation, verified migration and quota mapping, and register it in tests/run.mjs and tests/browser.mjs per plan:contracts/storage-schema.md (missing)
