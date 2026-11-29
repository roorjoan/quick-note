# Feature Specification: Keep-Style Interface Refresh

**Feature Branch**: `002-keep-style-interface`

**Created**: 2026-11-29

**Status**: Draft

**Input**: User description: "quiero mejorar la interfaz. que se parezca más a Google Keep." (referencia visual adjunta: captura de Google Keep con tema oscuro, barra superior de búsqueda, panel lateral de etiquetas, tarjetas en columnas y sección de notas fijadas).

## Clarifications

### Session 2026-11-29

- Q: ¿Cómo debe comportarse el panel lateral de navegación cuando la ventana es estrecha? → A: El panel se oculta y un botón de menú lo abre como cajón superpuesto, manteniendo accesibles Notes, Archive, Trash y las etiquetas.
- Q: ¿Qué disposición de tarjetas debe usar la zona principal para parecerse a la captura de Google Keep? → A: Columnas tipo mosaico con alturas variables y orden de lectura de arriba abajo por columna.
- Q: ¿Dónde deben estar las acciones de cada nota en la tarjeta rediseñada? → A: Aparecen al enfocar o pasar el cursor sobre la tarjeta, con un control de «más acciones» siempre accesible con teclado.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Recognizable Keep-style workspace (Priority: P1)

An authenticated user opens quick-note and immediately sees a workspace organized like the reference: a persistent top bar with the product name and search, a left navigation panel, and a central notes area. The user can tell at a glance where they are and how to move between Notes, Archive, Trash, and labels.

**Why this priority**: The request is primarily visual and structural. Without the overall layout in place, the smaller visual details have no value.

**Independent Test**: Sign in and confirm the three regions are present simultaneously, the current view is visually indicated, and the main regions remain visible while scrolling the notes area.

**Acceptance Scenarios**:

1. **Given** an authenticated user, **When** the app opens, **Then** a top bar, a left navigation panel, and a central notes area are all visible without additional interaction.
2. **Given** the main view, **When** the user looks at the navigation panel, **Then** Notes, Archive, Trash, and the existing labels are listed with the active destination clearly marked.
3. **Given** a long list of notes, **When** the user scrolls the notes area, **Then** the top bar and navigation panel stay in place.

---

### User Story 2 - Card grid with pinned section (Priority: P1)

An authenticated user sees notes as distinct cards arranged in a tidy, column-based layout. Pinned notes appear together in a clearly labeled section above the other notes, matching the reference image.

**Why this priority**: This is the defining visual pattern of the reference and directly improves scanning and recognition.

**Independent Test**: With at least one pinned note and several unpinned notes, confirm the pinned section is shown first, cards do not overlap, and the arrangement stays readable at common window widths.

**Acceptance Scenarios**:

1. **Given** at least one pinned note, **When** the main view is shown, **Then** a "Pinned" section appears above the remaining notes.
2. **Given** several notes of different lengths, **When** they are displayed, **Then** each note occupies its own card, cards form mosaic-style columns with variable heights, and no cards overlap.
3. **Given** no pinned notes, **When** the main view is shown, **Then** no pinned heading is displayed.

---

### User Story 3 - Composer as a prominent card (Priority: P2)

An authenticated user sees a single wide "Take a note…" prompt at the top of the notes area, styled like the reference composer. Activating it reveals the existing capture controls in the same visual language as the note cards.

**Why this priority**: It completes the Keep-like visual impression while reusing the existing capture behavior.

**Independent Test**: From the main view, confirm the prompt is visible above the note cards and that activating it exposes title, content, color, and label controls without leaving the page.

**Acceptance Scenarios**:

1. **Given** the main view, **When** the user views the top of the notes area, **Then** a collapsed composer prompt is visible above the note cards.
2. **Given** the collapsed composer, **When** the user activates it, **Then** capture controls appear in a surface that matches the note cards.
3. **Given** the composer is open, **When** the user saves or cancels, **Then** the interface returns to the same visual layout.

---

### User Story 4 - Label navigation panel (Priority: P2)

An authenticated user sees existing labels in the left navigation panel with their assigned colors and clear selection state, similar to the reference. Selecting a label changes the notes area to that label's notes.

**Why this priority**: Labels become easier to discover and switch, which matters once the collection grows.

**Independent Test**: With several labels assigned to notes, confirm each label appears in the navigation panel, the selected label is visually distinct, and choosing another label changes the displayed notes.

**Acceptance Scenarios**:

1. **Given** existing labels, **When** the navigation panel is shown, **Then** each label is listed with its name and assigned color marker.
2. **Given** a label view, **When** the user looks at the navigation panel, **Then** the active label is visibly distinguished from the others.
3. **Given** a user selects a different label, **When** the view changes, **Then** the notes area shows only notes bearing that label.

---

### User Story 5 - Dark visual theme and readable cards (Priority: P3)

An authenticated user experiences a dark interface inspired by the reference while all text, controls, and note content remain readable. Note colors, focus indicators, and status messages keep sufficient contrast.

**Why this priority**: The reference image uses a dark theme, but it must not compromise accessibility or the existing color-coding of notes.

**Independent Test**: With notes of every palette color and a focused card control, confirm all text and focus indicators remain clearly visible and meet the project's accessibility target.

**Acceptance Scenarios**:

1. **Given** the app is open, **When** the user views the interface, **Then** dark tokens are applied to the top bar, navigation panel, main surface, composer, and dialog chrome while note cards retain their assigned palette colors.
2. **Given** notes in every palette color, **When** the cards are displayed, **Then** title, preview text, and label chips remain readable.
3. **Given** a keyboard user tabs through cards and controls, **When** focus lands on a control, **Then** the focus indicator is clearly visible against the dark background.

---

### Edge Cases

- **Many labels**: When more labels exist than fit vertically, the navigation panel remains usable without hiding core destinations.
- **Long note titles or unbroken content**: Card text wraps without causing horizontal page scrolling.
- **Many label chips on a card**: The card shows a limited set of chips and an indication that more exist, with the full list available in the note.
- **Card actions on touch devices**: When hover is unavailable, the always-present "more actions" control exposes pin, archive, trash, restore, and delete actions as appropriate.
- **Very small viewport**: The left navigation panel is hidden behind a menu button that opens it as an overlay drawer; Notes, Archive, Trash, and labels remain reachable without horizontal body scrolling.
- **Palette contrast on dark surfaces**: Every note color keeps readable text and visible focus.
- **No notes, no pinned notes, empty archive or empty trash**: The corresponding empty message and next action remain visible and understandable in the new layout.
- **Search with no results**: The empty state names the query and current scope and offers a clear action.
- **Existing data**: Notes, labels, and state flags created before the refresh appear correctly with no user-visible loss.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The authenticated interface MUST present a persistent top region containing the product identity, a search entry point, and the available global actions.
- **FR-002**: The authenticated interface MUST present a persistent left navigation region containing Notes, Archive, Trash, and all existing labels.
- **FR-003**: The active destination MUST be visually distinguished in the navigation region.
- **FR-004**: The notes area MUST display notes as individual cards arranged in mosaic-style columns with a top-to-bottom reading order within each column.
- **FR-005**: Cards MUST vary in height according to their content without overlapping neighboring cards.
- **FR-006**: The main view MUST show pinned notes in a dedicated section above non-pinned notes when any pinned note exists.
- **FR-007**: Each note card MUST visibly present its title or fallback title, a content preview, assigned labels, and its palette color.
- **FR-008**: Label information on a card MUST be shown as readable chips, with a concise overflow indication when there are more than three labels.
- **FR-009**: The main view MUST show a collapsed composer prompt above the note cards.
- **FR-010**: Activating the composer MUST reveal the existing capture controls within a surface that matches the note cards.
- **FR-011**: The interface MUST use a predominantly dark visual theme, defined as dark tokens applied to the top bar, navigation panel, main surface, composer, and dialog chrome, while note cards retain their assigned palette colors.
- **FR-012**: The visual refresh MUST preserve the contrast of note text, focus indicators, controls, and status messages on every palette color.
- **FR-013**: The refreshed layout MUST remain usable at the documented minimum viewport width and at 200% zoom without horizontal scrolling of the body.
- **FR-014**: The refresh MUST NOT change note data, session behavior, storage behavior, or the meaning of pin, archive, trash, label, search, and export actions.
- **FR-015**: The refresh MUST NOT introduce new note capabilities such as reminders, images, attachments, checklists, or rich text.
- **FR-016**: The refresh MUST NOT add third-party visual assets or external network requests.
- **FR-017**: All existing keyboard paths, visible focus behavior, and live-region feedback MUST continue to work in the refreshed layout.
- **FR-018**: Below 700 CSS pixels, the left navigation panel MUST be reachable through a menu control that opens it as an overlay drawer.
- **FR-019**: Per-note actions MUST appear when the card is focused or hovered, and a keyboard-reachable "more actions" control MUST always expose those actions.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of existing authenticated user stories continue to pass unchanged after the visual refresh.
- **SC-002**: A user can identify the current view and locate the search entry point in under 3 seconds on first use of the refreshed layout.
- **SC-003**: A user can switch between Notes, Archive, Trash, and a label in one activation each, with no additional navigation steps.
- **SC-004**: A contrast audit of the palette, body text, controls, label chips, and focus indicators reports zero accessibility failures.
- **SC-005**: The layout shows no overlapping cards and no horizontal body scrolling at the documented minimum viewport width and at 200% zoom.
- **SC-006**: No new note data fields, storage keys, or network requests are introduced by the refresh.
- **SC-007**: All existing automated behavioral checks continue to pass after the refresh.

## Assumptions

- The screenshot is a visual reference for layout and theme, not a requirement to reproduce every Google Keep feature.
- Authentication, note data, persistence, export, and all existing behaviors remain unchanged.
- The dark theme becomes the default appearance; a separate light theme is out of scope.
- Reminders, drawings, images, audio notes, checklists, and rich text shown or implied by the reference are out of scope.
- Existing palette colors are retained and adapted for readable text on dark surfaces.
- Responsive behavior follows the existing documented minimum width and zoom requirements.
- The narrow-layout breakpoint is **700 CSS pixels**: below it the navigation panel becomes a drawer; at or above it the panel is always visible.
