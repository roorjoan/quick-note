# UI Contract: Keep-Style Interface Refresh

**Feature**: `002-keep-style-interface`

**Date**: 2026-11-29

**Scope**: This contract defines the refreshed user-facing structure, interaction attributes, keyboard/focus behavior, responsive behavior, and visual acceptance rules. It is binding for the implementation and for the smoke scenarios in [quickstart.md](../quickstart.md).

## Document Shell

`index.html` remains the single entry document. Its CSP, static top bar, boot panel, `<noscript>` notice, and module script remain unchanged. No new inline script, inline style, external font, image, or third-party asset is introduced.

The authenticated interface has three persistent regions:

```text
#app-root
├── top-bar                     (brand, search, global actions)
├── #primary-nav                (left navigation / overlay drawer)
└── #main-content               (composer prompt, pinned section, note columns)
```

The top bar and `#main-content` origin stay fixed; only the left navigation panel changes presentation at narrow widths.

## Top Bar

- Contains the product wordmark, the search field, and the existing Export and Log out actions.
- Search remains a labelled search field; no form submission is required.
- The top bar remains visible when the notes area scrolls.
- All existing `data-a` action values for search, export, and logout remain unchanged.

## Left Navigation / Drawer

- At 700 CSS pixels and above, the panel is always visible and contains:
  - Notes, Archive, Trash
  - all existing labels in alphabetical order with their color marker
  - Manage labels
- The active destination uses a visible highlight and `aria-current="page"`.
- Below 700 CSS pixels, the panel is hidden and a native menu button with `data-a="g"` and `aria-expanded` opens it as an overlay drawer.
- Opening the drawer does not remove the notes area. Closing it restores focus to the menu button.
- Escape closes an open drawer.
- The drawer MUST NOT trap focus; it behaves as a non-modal panel.
- Label discovery must not depend on opening Manage labels; labels remain in the panel/drawer.

## Composer Prompt

- The Main view shows one collapsed prompt above the note cards, styled as a wide card with the existing "Take a note…" text.
- Activating it reveals the existing title, content, color, label, Save, and Close controls in a surface matching the note cards.
- Save, cancel, status, and validation behavior remain exactly as defined by feature 001.
- The composer is shown only in the Main view.

## Note Cards

- Each note is rendered as one card with `data-note-id` and `data-color` unchanged.
- Cards are arranged in mosaic-style columns with variable heights and a top-to-bottom reading order within each column.
- DOM order remains unchanged; CSS layout MUST NOT reorder focusable elements.
- Cards MUST NOT overlap and MUST wrap without body horizontal scrolling.
- Each card visibly presents:
  - title, or "Untitled note" when the title is empty
  - a plain-text content preview
  - up to three label chips plus an overflow chip listing the remainder on demand
  - its palette color
- The Pinned section appears above other notes when any pinned note exists; it is omitted otherwise.
- Trashed cards remain read-only. The title/preview affordance does not open an editor; the always-present actions remain available.

## Card Actions

- Existing per-note actions keep their current `data-a` values and behavior.
- Secondary actions are visually revealed on card `:hover` and `:focus-within`.
- A native disclosure control (for example `<details>`/`<summary>`) is always available so keyboard and touch users can reach all actions without hover.
- The disclosure control does not add a new note state and does not persist anything.
- Destructive actions keep the existing confirmation dialogs and copy.

## Label Chips

- Chips use readable text on every palette background.
- When more than three labels are assigned, show at most three chips and one overflow chip with an accessible name listing the remaining labels.
- Label chips are display elements, not controls, in the refreshed layout.

## Dark Theme and Visual Tokens

- Dark tokens are applied to the top bar, navigation panel, main surface, composer, and dialog chrome. Note cards retain their assigned palette colors.
- All colors, spacing, radii, shadows, and type sizes remain declared as custom properties in `:root` in `css/styles.css`.
- Note text uses the existing `#202124` token on palette backgrounds.
- Focus indicator remains a 2 px high-contrast outline with 2 px offset and at least 3:1 contrast against the adjacent dark surface.
- Status and error regions keep `role="status"` / `role="alert"` behavior and readable colors.
- `prefers-reduced-motion: reduce` disables non-essential transitions.

## Responsive Behavior

| Viewport | Behavior |
|----------|----------|
| 700 px and above | Left panel visible; cards in multiple mosaic columns. |
| Below 700 px | Left panel becomes an overlay drawer; cards use fewer columns. |
| 320 CSS px | Single card column; no body horizontal scrolling; drawer usable. |
| 200% zoom | All controls usable; text does not clip; no horizontal body scrolling. |

## Keyboard and Focus

| Context | Required behavior |
|---------|-------------------|
| Menu button | Enter/Space opens drawer; `aria-expanded` updates; Escape closes and returns focus to button. |
| Drawer | Tab moves through destinations in DOM order; no focus trap. |
| Cards | Title button opens editor (except Trash); focus order unchanged. |
| Card actions | Reachable by Tab through the always-available disclosure; hover is not required. |
| Composer | Existing Save/Close and Escape behavior unchanged. |
| Editor | Existing autosave, Escape, and focus-return behavior unchanged. |
| Dialogs | Existing native `<dialog>` focus and Escape behavior unchanged. |

No positive `tabindex` values are introduced.

## Test Hooks

- Existing `data-a`, `data-id`, `data-label-id`, `data-c`, and `data-state` hooks remain stable.
- The menu button uses `data-a="g"` and an `aria-expanded` attribute.
- Card color and note identity hooks remain unchanged.

## Explicitly Unchanged

- Note data, labels, session, storage, migration, export, search scoping, ordering, and confirmation copy.
- All 42 automated checks must continue to pass.
- Zero third-party requests and zero new runtime dependencies.
