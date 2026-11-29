# Implementation Plan: Keep-Style Interface Refresh

**Branch**: `002-keep-style-interface` | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-keep-style-interface/spec.md`

**Note**: This plan applies a visual and layout refresh to the existing static application. It introduces no new note capability, data field, storage key, framework, build step, or third-party asset.

## Summary

Replace the current utilitarian layout with a Google Keep-inspired dark workspace: a persistent top bar, a left navigation panel that becomes a drawer on narrow screens, a prominent composer card, mosaic-style note columns, a dedicated Pinned section, and card actions that appear on hover/focus with a keyboard-reachable overflow control. All existing behavior, data, and accessibility gates remain unchanged.

## Technical Context

**Language/Version**: Existing HTML5, CSS3 custom properties, native ES2022 modules (`.mjs`); no transpilation.

**Primary Dependencies**: None. Browser platform APIs only.

**Storage**: Unchanged from feature 001 — `localStorage` below 1 MB/500 notes, `IndexedDB` above, session flag in `localStorage`. This feature writes no new persisted field.

**Testing**: Existing framework-free runner (`node tests/run.mjs`, `tests/index.html`) plus manual smoke scenarios in [quickstart.md](./quickstart.md). No test framework.

**Target Platform**: Static HTTPS host (GitHub Pages/Vercel) and local HTTP server; current/previous Chrome, Firefox, Safari, Edge and iOS Safari 16+.

**Project Type**: Single-project static web application (frontend only).

**Performance Goals**: Keep JavaScript under 51,200 B, CSS under 20,480 B, HTML under 10,240 B, zero third-party requests, no layout shift, search under 300 ms for 1,000 notes, main view interactive within 2 s on the performance baseline.

**Constraints**: Constitution v1.1.0 gates: zero frameworks, native modules without build, byte budgets, WCAG 2.1 AA, local-only data, pure testable logic, confirmation/feedback rules, one stylesheet with token table, CSP with `script-src 'self'` / `style-src 'self'` / no unsafe inline or eval.

**Scale/Scope**: Visual refresh only. Existing 1,000-note scale, 10-color palette, 6 views, single user. No new entities.

**Measured baseline (before this feature)**: JS 50,666 B, CSS 8,324 B, HTML 1,049 B. JavaScript headroom is only 534 B, so the plan must reclaim bytes before adding JS.

**Measured after implementation**: JS 51,196 B, CSS 9,259 B, HTML 1,049 B. All budgets pass; the JavaScript margin is 4 B, so future changes must reclaim bytes first.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle / gate | How this plan satisfies it | Status |
|------------------|----------------------------|--------|
| I. Zero-Framework Simplicity | No dependency, CDN, build step, or component library; CSS and existing native DOM helpers only. | PASS |
| II. Progressive Enhancement & Accessibility | Native buttons, visible focus, 2 px outline, AA contrast on dark surfaces, keyboard-reachable drawer and card actions, reduced motion, 320 px/200% zoom. | PASS |
| III. Performance & Lightweight Footprint | CSS budget has ample room; JavaScript has 534 B headroom, so implementation must first remove redundant strings/code and keep net JS under 51,200 B. No images, fonts, or new assets. | PASS |
| IV. Modular JavaScript Without a Build Step | Changes confined to existing `js/ui/*` modules and `css/styles.css`; no new globals, no bundling. | PASS |
| V. Local-First Data Ownership | No storage schema, export format, or network behavior changes; no note content leaves the browser. | PASS |
| VI. Testable Behavior Without a Test Framework | Existing 42 checks must remain green; new behavior is verified with documented manual smoke steps; no DOM test framework added. | PASS |
| VII. UX Consistency & Immediate Feedback | Single stylesheet and token table extended with dark tokens; existing status/error/confirmation patterns retained. | PASS |
| Additional constraints | CSP unchanged; `textContent` remains the only user-content insertion path; demo credential allowance unchanged. | PASS |
| Workflow gates | Constitution Check present; research, data-model note, UI contract, and quickstart generated below. | PASS |

**Gate result**: PASS. No violations or exceptions requested.

## Project Structure

### Documentation (this feature)

```text
specs/002-keep-style-interface/
├── plan.md              # This file
├── research.md          # Phase 0 decisions
├── data-model.md        # Phase 1 — confirms no new entities
├── quickstart.md        # Phase 1 validation guide
├── contracts/
│   └── ui-contract.md   # Refreshed layout, components, keyboard and ARIA contract
└── checklists/
    └── requirements.md  # Spec quality checklist
```

### Source Code (repository root)

```text
index.html               # Unchanged shell and CSP; no new inline assets
css/styles.css           # ONLY stylesheet: dark tokens, drawer, mosaic columns, card chrome
js/
├── app.mjs              # Minimal wiring for drawer toggle; reuses existing state
├── events.mjs           # Add drawer toggle action mapping
├── ui/
│   ├── render.mjs       # Top bar/nav/main shell adjustments
│   ├── navigation.mjs   # Nav panel + drawer behavior
│   ├── cards.mjs        # Card chrome, hover/focus actions, overflow control
│   ├── composer.mjs     # Composer prompt styling reuse
│   ├── editor.mjs       # Inline editor visual alignment
│   └── dialogs.mjs      # Unchanged behavior, restyled by CSS
tests/                   # Existing suites unchanged; manual smoke in quickstart.md
docs/README.md           # Optional note about refreshed appearance
```

**Structure Decision**: Single static frontend project. No new source directories, no new runtime dependencies, no build output. The existing 001 feature artifacts remain untouched.

## Phase 0: Research

All technical unknowns are resolved. The specification, clarifications, and constitution determine the choices. No `NEEDS CLARIFICATION` markers remain.

Key decisions documented in [research.md](./research.md):

1. Dark theme implemented solely with CSS custom properties; no theme toggle.
2. Mosaic columns via CSS multi-column layout with `break-inside: avoid`.
3. Narrow-screen navigation as an overlay drawer opened by a native menu button.
4. Card actions revealed on `:hover`/`:focus-within`, with an always-reachable overflow control.
5. Composer prompt and label chips reuse existing DOM and state.
6. No new data model, storage key, or export field.
7. Accessibility retained: focus ring, AA contrast, reduced motion, 320 px/200% zoom.
8. JavaScript byte headroom recovered by removing redundant code before adding drawer wiring.
9. Verification via existing 42 automated checks plus manual visual/keyboard smoke tests.
10. GitHub Pages/Vercel deployment unchanged; no new assets or requests.

## Phase 1: Design & Contracts

Generated artifacts:

- [data-model.md](./data-model.md) — confirms no new entities; references feature 001 model.
- [contracts/ui-contract.md](./contracts/ui-contract.md) — refreshed layout, components, actions, keyboard/focus, ARIA, responsive and visual acceptance rules.
- [quickstart.md](./quickstart.md) — run and validation guide for the refresh.

The UI contract deliberately reuses existing `data-a` action names so no domain, store, or storage module changes are needed.

## Post-Design Constitution Check

*Re-check after Phase 1 design.*

| Gate | Post-design result | Status |
|------|--------------------|--------|
| Zero-framework simplicity | Design uses only CSS and existing native DOM modules. | PASS |
| Progressive enhancement & accessibility | Drawer and card actions have native, keyboard-reachable controls; AA contrast and focus rules explicit in UI contract. | PASS |
| Performance & lightweight footprint | CSS has ample budget; JS plan requires byte reclamation before drawer wiring; no assets added. | PASS |
| Modular JavaScript | Changes confined to `js/ui/*`, `js/events.mjs`, and `js/app.mjs`; no new globals. | PASS |
| Local-first data ownership | No storage, export, or network changes. | PASS |
| Testable behavior | Existing 42 checks retained; new behavior verified manually per quickstart. | PASS |
| UX consistency | Single stylesheet with extended dark token table; existing feedback patterns retained. | PASS |
| Additional constraints | CSP, `textContent`, budgets, and credential allowance unchanged. | PASS |

**Post-design result**: PASS. No new violations, dependencies, or exceptions.

## Complexity Tracking

No constitution violations or exceptions. The only notable constraint is the 534-byte JavaScript headroom; mitigation is source cleanup before adding minimal drawer wiring, not a build step or minification.

## Delivery Risks

| Risk | Mitigation |
|------|------------|
| JavaScript budget exceeded by new UI wiring | Reclaim bytes by removing redundant strings/dead code first; measure after each UI module change. |
| Dark palette contrast failure | Use the documented `#202124` text token and audit every palette background against the dark chrome. |
| Mosaic columns break keyboard order | Keep DOM order unchanged; CSS columns must not reorder focusable elements. |
| Hover-hidden actions become unreachable on touch/keyboard | Always render a native overflow control; reveal extra actions on `:focus-within` as well as hover. |
| Drawer traps focus or hides active view | Use a native button with `aria-expanded`; Escape closes; restore focus to the toggle; never hide the main content permanently. |
| Existing tests regress | Keep data-a action names and DOM hooks stable; run all 42 checks after each phase. |
| GitHub Pages shows stale UI | Commit and push; Pages rebuilds from `main`. |

## Budget Allocation

| Artifact | Hard budget | Baseline | Design target |
|----------|-------------|----------|---------------|
| JavaScript | < 51,200 B | 50,666 B | ≤ 51,100 B after reclamation |
| CSS | < 20,480 B | 8,324 B | 12–15 KB |
| HTML | < 10,240 B | 1,049 B | ≤ 1,200 B |
| Third-party requests | 0 | 0 | 0 |

No minifier, bundler, or dependency may be used to meet these targets. Measure with the constitution command after implementation.

## Implementation Sequence

1. Extend `css/styles.css` with dark tokens, top bar/nav chrome, drawer, and mosaic layout rules.
2. Restyle existing cards, composer, and editor without changing their data attributes or behavior.
3. Add minimal drawer toggle wiring in `js/ui/render.mjs`, `js/ui/navigation.mjs`, `js/events.mjs`, and `js/app.mjs`, reclaiming JS bytes first.
4. Verify all 42 automated checks, byte budgets, contrast, keyboard paths, and responsive scenarios from `quickstart.md`.
5. Commit and push to refresh GitHub Pages.
