# Phase 0 Research: Keep-Style Interface Refresh

**Feature**: `002-keep-style-interface`

**Date**: 2026-11-29

**Status**: Complete. No `NEEDS CLARIFICATION` items remain.

## Research Scope

The stack is fixed by the constitution and feature 001: HTML5, CSS3, native ES modules, no framework, no build step. The specification plus three clarifications resolve the remaining choices. Research therefore focuses on layout techniques, accessibility, and budget management rather than technology selection.

## Decisions

### R-001: Dark theme via tokens only

**Decision**: Introduce dark surface and text tokens in `:root` in `css/styles.css`. No theme toggle is offered; the refreshed interface is dark by default.

**Rationale**: The reference image uses a dark chrome, and the spec explicitly puts a light theme out of scope. CSS tokens keep the single-stylesheet rule and avoid new controls or state.

**Alternatives considered**: A theme toggle would add state and controls not requested; a separate stylesheet would violate the single-stylesheet rule; inline styles would violate CSP.

### R-002: Mosaic columns with CSS multi-column layout

**Decision**: Arrange note cards in CSS multi-column containers with a column gap and `break-inside: avoid` on cards. Reading order remains top-to-bottom within each column, and DOM order is unchanged.

**Rationale**: It matches the clarification and the reference image: variable-height cards packed into columns without overlap. CSS-only layout preserves keyboard order and adds no JavaScript.

**Alternatives considered**: A uniform grid was rejected because the clarification chose variable heights; JavaScript masonry was rejected as unnecessary complexity and a byte-budget risk.

### R-003: Narrow-screen navigation as an overlay drawer

**Decision**: Hide the left navigation panel on narrow viewports and expose it through a native menu button with `aria-expanded`. The drawer overlays content, closes on Escape or toggle, and restores focus to the toggle.

**Rationale**: It matches clarification Q1 and keeps Notes, Archive, Trash, and labels reachable without consuming the full viewport width. A native button preserves keyboard behavior without a focus trap.

**Alternatives considered**: A horizontal row was rejected because it crowds the top bar; hiding labels behind Manage labels was rejected because it degrades label discovery.

### R-004: Card actions on hover/focus plus overflow control

**Decision**: Keep the existing per-note action buttons in the DOM with their current `data-a` values. Use CSS `:hover` and `:focus-within` to reveal secondary actions, and keep a native overflow control always available to keyboard and touch users.

**Rationale**: It matches clarification Q3 and the Keep-like clean card appearance while preserving accessibility and all existing tests.

**Alternatives considered**: Removing buttons from the DOM until hover would break keyboard/touch access; a separate JavaScript menu would add bytes and complexity.

### R-005: Reuse composer and label chip structures

**Decision**: Restyle the existing collapsed composer trigger as a Keep-like prompt card and reuse the existing label-chip markup, including the overflow chip, without adding new state.

**Rationale**: The refresh is visual only; reusing structures keeps data, tests, and behavior stable.

**Alternatives considered**: A new composer component would add duplicate state and risk regression.

### R-006: No new data model or storage fields

**Decision**: Do not add entities, fields, storage keys, or export fields. Note, Label, Session, and PersistedState remain exactly as defined in feature 001.

**Rationale**: The spec states the refresh must not change note data, session behavior, storage behavior, or action meaning.

**Alternatives considered**: Persisting a theme preference was rejected as out of scope and would require a schema/storage change.

### R-007: Accessibility retained on dark surfaces

**Decision**: Keep `#202124` text on palette backgrounds where contrast remains valid, use a high-contrast focus ring against the dark chrome, support reduced motion, and verify 320 px and 200% zoom.

**Rationale**: The constitution treats accessibility as correctness, and SC-004 requires zero contrast failures.

**Alternatives considered**: Lower-contrast decorative text or focus colors were rejected; hiding focus outlines was rejected.

### R-008: JavaScript byte reclamation before wiring

**Decision**: Before adding drawer wiring, remove redundant strings and dead code from existing UI/app modules. Keep net runtime JavaScript below 51,200 B. No build step or minifier may be used.

**Rationale**: The measured baseline is 50,666 B, leaving only 534 B of headroom. Reclamation is the only compliant way to add a small amount of behavior.

**Alternatives considered**: Minification was rejected by Principle IV; adding a dependency was rejected by Principle I; dropping required behavior was rejected by the spec.

### R-009: Verification through existing tests and manual smoke

**Decision**: Keep all 42 framework-free checks green. Verify the new layout with manual scenarios for drawer, mosaic columns, hover/focus actions, contrast, keyboard, and responsive behavior in `quickstart.md`.

**Rationale**: Principle VI forbids a test framework and requires documented manual smoke steps for UI changes.

**Alternatives considered**: Adding a DOM test framework was rejected; relying only on visual inspection was rejected because keyboard and budget checks need explicit steps.

### R-010: Deployment unchanged

**Decision**: Continue serving the same static files from GitHub Pages/Vercel. No new asset, request, or server component.

**Rationale**: The app already deploys successfully; the refresh changes only presentation.

**Alternatives considered**: A CDN-hosted font or icon set was rejected by the zero-third-party constraint.

## Resolved Unknowns

| Item | Resolution |
|------|------------|
| Theme | Dark by default, no toggle |
| Card arrangement | Mosaic columns, variable heights |
| Narrow navigation | Overlay drawer via menu button |
| Card actions | Hover/focus reveal plus always-reachable overflow control |
| Data changes | None |
| Dependencies/assets | None |
| Test approach | Existing 42 checks + manual smoke |
| Deployment | Static, unchanged |

## Open Questions

None.
