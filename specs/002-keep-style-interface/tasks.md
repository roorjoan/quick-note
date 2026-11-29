# Tasks: Keep-Style Interface Refresh

**Input**: Design documents from `/specs/002-keep-style-interface/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/, `.specify/memory/constitution.md`.

**Tests**: No new automated test tasks. The spec requires existing automated checks to keep passing and adds documented manual smoke scenarios in `quickstart.md`. Verification tasks appear in the final phase.

**Data model note**: `data-model.md` declares no new entities or constrained fields, so constrained-field citation checks are not applicable. Existing feature 001 fields must remain unchanged.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1–US5)
- Include exact file paths in descriptions

## Path Conventions

- **Static web app**: `index.html`, `css/`, `js/`, `tests/`, `docs/` at repository root
- **Feature docs**: `specs/002-keep-style-interface/`
- **Only stylesheet**: `css/styles.css`
- **Runtime modules**: `js/**/*.mjs`; native ES modules, no build output

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirm the baseline before visual changes

- [X] T001 Run `node tests/run.mjs` and record the 42/42 baseline in `docs/README.md`
- [X] T002 Measure baseline byte budgets using the commands in `specs/002-keep-style-interface/quickstart.md` and record them in `docs/README.md`
- [X] T003 [P] Review `specs/002-keep-style-interface/contracts/ui-contract.md` and confirm existing `data-a`, `data-id`, `data-label-id`, `data-c`, and `data-state` hooks in `js/events.mjs` and `js/ui/*.mjs` are not renamed

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Prepare the token system and JavaScript headroom before any story work

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T004 Reclaim redundant strings and dead code in `js/ui/render.mjs` and `js/app.mjs` to create JavaScript byte headroom per `specs/002-keep-style-interface/plan.md`
- [X] T005 Define dark theme custom properties, focus-ring tokens, and updated contrast tokens in `:root` of `css/styles.css` per `specs/002-keep-style-interface/contracts/ui-contract.md`
- [X] T006 Establish persistent shell chrome styles for top bar, navigation panel, and main region in `css/styles.css` per `specs/002-keep-style-interface/contracts/ui-contract.md`
- [X] T007 [P] Verify no schema, storage, or export changes are introduced by scanning `js/store.mjs` and `js/domain/*.mjs` against `specs/002-keep-style-interface/data-model.md`

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Recognizable Keep-style workspace (Priority: P1) 🎯 MVP

**Goal**: Deliver the persistent top bar, left navigation, and central notes area with a narrow-screen drawer.

**Independent Test**: Sign in and confirm all three regions are visible; the active view is marked; and on a narrow width the menu button opens a drawer with all destinations reachable.

### Implementation for User Story 1

- [X] T008 [P] [US1] Expose a menu toggle button with `data-a="g"` and `aria-expanded` in `js/ui/render.mjs` per `specs/002-keep-style-interface/contracts/ui-contract.md`
- [X] T009 [P] [US1] Add the `g` drawer-toggle action mapping in `js/events.mjs` per `specs/002-keep-style-interface/contracts/ui-contract.md`
- [X] T010 [US1] Wire drawer open, Escape close, and focus restoration in `js/app.mjs` per `specs/002-keep-style-interface/contracts/ui-contract.md`
- [X] T011 [US1] Style active destination highlight and `aria-current` presentation in `css/styles.css` per `specs/002-keep-style-interface/contracts/ui-contract.md`
- [X] T012 [US1] Implement overlay drawer styles below 700 CSS pixels in `css/styles.css` per `specs/002-keep-style-interface/contracts/ui-contract.md`

**Checkpoint**: V1 workspace layout is independently verifiable

---

## Phase 4: User Story 2 - Card grid with pinned section (Priority: P1)

**Goal**: Present notes as variable-height cards in mosaic columns with a Pinned section above other notes.

**Independent Test**: With pinned and unpinned notes of different lengths, confirm the pinned section appears first, cards do not overlap, and focus order is unchanged.

### Implementation for User Story 2

- [X] T013 [P] [US2] Implement mosaic multi-column layout with `break-inside: avoid` in `css/styles.css` per `specs/002-keep-style-interface/contracts/ui-contract.md`
- [X] T014 [US2] Style card surface, padding, radius, shadow, and palette backgrounds in `css/styles.css` per `specs/002-keep-style-interface/contracts/ui-contract.md`
- [X] T015 [US2] Style Pinned and Others section headings and spacing in `css/styles.css` per `specs/002-keep-style-interface/contracts/ui-contract.md`
- [X] T016 [US2] Confirm card DOM order and data hooks remain unchanged in `js/ui/cards.mjs` per `specs/002-keep-style-interface/contracts/ui-contract.md`

**Checkpoint**: V3 card grid is independently verifiable

---

## Phase 5: User Story 3 - Composer as a prominent card (Priority: P2)

**Goal**: Restyle the existing composer prompt and expanded form as a Keep-like card without changing behavior.

**Independent Test**: Confirm the collapsed prompt sits above cards, activates in place, and Save/Cancel behavior is unchanged.

### Implementation for User Story 3

- [X] T017 [P] [US3] Style the collapsed composer trigger as a wide prompt card in `css/styles.css` per `specs/002-keep-style-interface/contracts/ui-contract.md`
- [X] T018 [US3] Align the expanded composer form surface with card styling in `css/styles.css` and `js/ui/composer.mjs` per `specs/002-keep-style-interface/contracts/ui-contract.md`

**Checkpoint**: V2 composer prompt is independently verifiable

---

## Phase 6: User Story 4 - Label navigation panel (Priority: P2)

**Goal**: Show existing labels with color markers and clear selection state in the navigation panel/drawer.

**Independent Test**: With several labels, confirm each appears with its color marker, the active label is distinct, and selecting another label changes the notes area.

### Implementation for User Story 4

- [X] T019 [P] [US4] Style label list rows and color markers in `css/styles.css` per `specs/002-keep-style-interface/contracts/ui-contract.md`
- [X] T020 [US4] Render label entries with color marker and active state in `js/ui/navigation.mjs` per `specs/002-keep-style-interface/contracts/ui-contract.md`
- [X] T021 [US4] Style label chips and the overflow chip in `css/styles.css` per `specs/002-keep-style-interface/contracts/ui-contract.md`

**Checkpoint**: V4 label navigation is independently verifiable

---

## Phase 7: User Story 5 - Dark visual theme and readable cards (Priority: P3)

**Goal**: Keep the dark interface readable and accessible, with card actions revealed on hover/focus but always reachable by keyboard and touch.

**Independent Test**: Audit contrast on every palette background, tab through cards to reach actions, and verify reduced-motion and 320 px / 200% zoom behavior.

### Implementation for User Story 5

- [X] T022 [P] [US5] Verify and adjust palette text and focus contrast tokens in `css/styles.css` per `specs/002-keep-style-interface/contracts/ui-contract.md`
- [X] T023 [US5] Add card action reveal styles for `:hover` and `:focus-within` in `css/styles.css` per `specs/002-keep-style-interface/contracts/ui-contract.md`
- [X] T024 [US5] Add always-reachable native disclosure styling for card actions in `css/styles.css` and `js/ui/cards.mjs` per `specs/002-keep-style-interface/contracts/ui-contract.md`
- [X] T025 [US5] Add reduced-motion and 320 px / 200% zoom responsive rules in `css/styles.css` per `specs/002-keep-style-interface/contracts/ui-contract.md`

**Checkpoint**: V6 and V7 accessibility scenarios are independently verifiable

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Validate that the refresh preserved behavior and budgets

- [X] T026 Run `node tests/run.mjs`, confirm 42/42, and record result in `docs/README.md`
- [X] T027 Measure final JavaScript, CSS, and HTML byte budgets and record results in `docs/README.md` and `specs/002-keep-style-interface/plan.md`
- [X] T028 [P] Perform the contrast audit from `specs/002-keep-style-interface/quickstart.md` and record ratios in `docs/README.md`
- [X] T029 Perform keyboard-only smoke (drawer, card actions, composer, editor, search, export) per `specs/002-keep-style-interface/quickstart.md`, including first-use identification under 3 seconds and one-activation view switching from SC-002/SC-003, and record result in `docs/README.md`
- [X] T030 Perform responsive smoke below 700 px, at 320 px, and at 200% zoom per `specs/002-keep-style-interface/quickstart.md` and record result in `docs/README.md`
- [X] T031 [P] Verify GitHub Pages deployment after push per `specs/002-keep-style-interface/quickstart.md`
- [X] T032 Commit and push all changes to `main` so GitHub Pages rebuilds

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3–7)**: All depend on Foundational completion; follow priority order P1 → P2 → P3
- **Polish (Phase 8)**: Depends on all user stories being complete

### User Story Dependencies

- **US1 (P1)**: Can start after Foundational; no dependency on other stories
- **US2 (P1)**: Can start after Foundational; integrates with US1 shell but independently testable
- **US3 (P2)**: Can start after Foundational; integrates with US1/US2 visual language
- **US4 (P2)**: Can start after Foundational; integrates with US1 navigation
- **US5 (P3)**: Can start after Foundational; depends on US2/US4 visuals for contrast verification

### Within Each User Story

- Core styling before integration wiring
- Keeps existing `data-a` action names and DOM hooks stable
- Story verification checkpoint before moving to next priority

### Parallel Opportunities

- Setup: T003
- Foundational: T007
- US1: T008 + T009
- US2: T013
- US3: T017
- US4: T019
- US5: T022
- Polish: T028 + T031

Different stories can be worked on in parallel only if the shared `css/styles.css` edits are coordinated sequentially.

---

## Parallel Examples by User Story

```text
Setup:        T003
Foundational: T007
US1:          T008 + T009; then T010, T011, T012
US2:          T013; then T014, T015, T016
US3:          T017; then T018
US4:          T019; then T020, T021
US5:          T022; then T023, T024, T025
Polish:       T028 + T031; remaining tasks sequential
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 Setup
2. Complete Phase 2 Foundational (CRITICAL)
3. Complete Phase 3 US1
4. **STOP and VALIDATE** V1
5. Deploy/demo the recognizable workspace

### Incremental Delivery

1. Setup + Foundational → tokens and headroom ready
2. US1 → V1 → demo
3. US2 → V3 → demo
4. US3 → V2 → demo
5. US4 → V4 → demo
6. US5 → V6/V7 → demo
7. Polish → full validation and push

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. After Foundational:
   - Developer A: US1 + US4 (navigation/drawer/labels)
   - Developer B: US2 + US3 (cards/composer)
   - Developer C: US5 (contrast/accessibility) after A/B land
3. Coordinate all `css/styles.css` edits to avoid conflicts

---

## Notes

- [P] tasks = different files, no dependencies on incomplete tasks
- [Story] label maps task to user story for traceability
- Each story is independently completable and testable via its V-scenario in `quickstart.md`
- No new data fields or storage keys; `data-model.md` citation check is not applicable
- Commit after each logical group; stop at checkpoints to validate independently
