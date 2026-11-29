# Quickstart: Keep-Style Interface Refresh

**Feature**: `002-keep-style-interface`

**Date**: 2026-11-29

**Purpose**: Validate that the refreshed interface looks and behaves like the reference while all existing functionality and budgets remain intact.

## Prerequisites

- The app files from repository root: `index.html`, `css/`, `js/`, `tests/`, `docs/`.
- Node.js 20+ for the automated checks.
- Python 3.9+ or any static HTTP server for local viewing.
- No package installation, build step, or third-party asset.

## Run Locally

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Open <http://127.0.0.1:8080/>. Native ES modules require HTTP; `file://` is not supported.

Sign in with the unchanged demo credentials `admin` / `Admin.123`.

## Automated Checks

```bash
node tests/run.mjs
```

Expected: **42 passed, 0 failed**. The refresh must not change any existing behavioral check.

## Byte Budgets

```bash
find . -name '*.mjs' -not -path './tests/*' -exec cat {} + | wc -c
wc -c css/styles.css index.html
```

| Artifact | Hard budget | Baseline |
|----------|-------------|----------|
| JavaScript | < 51,200 B | 50,666 B |
| CSS | < 20,480 B | 8,324 B |
| HTML | < 10,240 B | 1,049 B |
| Third-party requests | 0 | 0 |

If JavaScript exceeds the budget, reclaim redundant source before adding behavior. No minifier, bundler, or dependency may be used.

## Visual Smoke Scenarios

### V1 — Workspace layout

- [ ] After sign-in, the top bar, left navigation, and notes area are all visible.
- [ ] On first use, a reviewer can identify the current view and locate the search entry point in under 3 seconds (SC-002).
- [ ] Switching between Notes, Archive, Trash, and a label takes one activation each with no extra steps (SC-003).
- [ ] The top bar and navigation stay visible while the notes area scrolls.
- [ ] The active view is visually highlighted in the navigation.

### V2 — Composer prompt

- [ ] The Main view shows a wide collapsed "Take a note…" prompt above the cards.
- [ ] Activating it reveals title, content, color, label, Save, and Close controls.
- [ ] Saving returns to the collapsed prompt and the new note appears.
- [ ] Cancelling a non-empty draft still uses the existing discard confirmation.

### V3 — Mosaic cards and pinned section

- [ ] Notes appear as separate cards in mosaic-style columns with variable heights.
- [ ] Cards do not overlap and DOM focus order is unchanged.
- [ ] With pinned notes, a "Pinned" section appears above other notes.
- [ ] With no pinned notes, no pinned heading appears.
- [ ] Long titles and unbroken content wrap without horizontal scrolling.

### V4 — Labels and chips

- [ ] Existing labels appear in the left navigation with their color marker.
- [ ] Selecting a label shows only that label's active notes.
- [ ] Cards show up to three label chips; a fourth or later label is represented by an overflow chip.
- [ ] The overflow chip has an accessible name listing the hidden labels.

### V5 — Card actions

- [ ] On hover, secondary card actions become visible.
- [ ] With keyboard focus on a card, the same actions become visible via focus.
- [ ] A native disclosure control is always reachable by Tab and exposes all actions without hover.
- [ ] Pin, archive, trash, restore, and delete still use their existing confirmations and status messages.

### V6 — Dark theme and contrast

- [ ] Dark tokens are applied to the top bar, navigation panel, main surface, composer, and dialog chrome; note cards keep their assigned palette colors.
- [ ] Measure text, chips, controls, focus ring, and status/error colors with a ratio checker (DevTools color picker or WebAIM Contrast Checker).
- [ ] Record zero WCAG 2.1 AA failures.
- [ ] Verify the focus ring is clearly visible on every palette background.
- [ ] Verify note text remains readable on all 10 palette colors.

### V7 — Narrow viewport and drawer

- [ ] Below 700 CSS pixels, the left navigation is hidden and a menu button is visible.
- [ ] Activating the menu button opens the drawer and sets `aria-expanded="true"`.
- [ ] Notes, Archive, Trash, and labels are reachable in the drawer.
- [ ] Escape closes the drawer and returns focus to the menu button.
- [ ] The drawer does not trap focus.
- [ ] At 320 CSS px, cards form a single column with no body horizontal scrolling.
- [ ] At 200% zoom, controls remain usable and text does not clip.

### V8 — No regression in existing flows

- [ ] Search still filters as you type, scoped to the current view.
- [ ] Color filter still combines with search and clears on navigation.
- [ ] Reload returns to Main with search and color filters cleared and the session intact.
- [ ] Export still downloads a JSON backup locally with no network request carrying note content.
- [ ] Corrupt data still shows the recovery panel without overwriting data.

## Deployment Verification

After pushing to `main`:

```bash
curl -sI https://roorjoan.github.io/quick-note/
gh api repos/roorjoan/quick-note/pages --jq '.status'
```

- Confirm status `built` and HTTP 200.
- Open the live URL and repeat V1, V3, V6, and V7.
- DevTools → Network: only same-origin requests; zero third-party.
- DevTools → Console: no CSP violations.

## Definition of Done

- [ ] All V1–V8 scenarios pass.
- [ ] `node tests/run.mjs` reports 42/42.
- [ ] All byte budgets pass.
- [ ] Contrast audit records zero failures.
- [ ] Keyboard-only run completes drawer, actions, composer, editor, search, and export.
- [ ] GitHub Pages shows the refreshed interface.
- [ ] No new data, storage, or third-party dependency was introduced.

## Related Documents

- [Specification](./spec.md)
- [Implementation plan](./plan.md)
- [Research decisions](./research.md)
- [Data model (no changes)](./data-model.md)
- [UI contract](./contracts/ui-contract.md)
- [Feature 001 data model](../001-personal-notes-app/data-model.md)
