# Implementation Plan: quick-note Personal Notes

**Branch**: `001-personal-notes-app` | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-personal-notes-app/spec.md`

**Note**: This plan implements the approved specification with HTML5, CSS3, and native
ECMAScript 2022 modules. No framework, build step, transpiler, bundler, or runtime dependency is
introduced.

## Summary

Deliver a static, single-page note-taking application for one local user. A demo authentication
gate unlocks private notes; a keyed DOM renderer supports quick capture, inline editing, labels,
scoped search, color filters, pin/archive/trash, and JSON export. Persistence uses `localStorage`
below the constitution thresholds and `IndexedDB` above them, with verified migration and explicit
quota and corruption recovery. Pure domain functions are covered by a framework-free test runner.
Accessibility, CSP, and byte budgets are treated as delivery gates, not post-hoc checks.

## Technical Context

**Language/Version**: HTML5; CSS3 with custom properties; ECMAScript 2022 native ES modules
(`.mjs`); no transpilation.

**Primary Dependencies**: None. Browser platform APIs only: DOM, `<dialog>`, `localStorage`,
`IndexedDB`, `crypto`, `Blob`, `URL`, `Intl` where needed.

**Storage**: `localStorage` for the session flag and for note data below 1 MB serialized and fewer
than 500 notes; `IndexedDB` above either threshold, with a verified one-way migration.

**Testing**: Framework-free assertion runner in `tests/` with a browser entry
(`tests/index.html`) and a Node entry (`tests/run.mjs`); manual smoke tests in
[quickstart.md](./quickstart.md). No test framework.

**Target Platform**: Static web host or local HTTP server; current and previous major versions of
Chrome, Firefox, Safari, and Edge; iOS Safari 16+. Native ES modules require HTTP, not `file://`.

**Project Type**: Single-project static web application (frontend only).

**Performance Goals**: Under 50 KB unminified JavaScript, under 20 KB CSS, and under 10 KB HTML;
search over 1,000 notes in under 300 ms; interactive main view within 2 seconds; no app-shell layout
shift. Timings are measured on the spec's Performance baseline: localhost, cache disabled, a
4-core/8 GB/SSD laptop on current Chrome or Firefox.

**Constraints**: No frameworks, build step, bundling, or third-party runtime requests; no note
content transmitted over the network; WCAG 2.1 AA; CSP with `script-src 'self'` and
`style-src 'self'`; 320 CSS pixel minimum width; 1,000-note scale.

**Scale/Scope**: One user, up to 1,000 notes, 10 palette colors, 11 user stories, 6 views, one
browser profile.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle / gate | How this plan satisfies it | Status |
|------------------|----------------------------|--------|
| I. Zero-Framework Simplicity (NON-NEGOTIABLE) | Zero dependencies; native DOM, ES modules, and CSS custom properties only; no build or CDN; dependency admission process not triggered. | PASS |
| II. Progressive Enhancement & Accessibility | Semantic HTML; native `dialog`, `button`, `fieldset`, radio and checkbox controls; skip link; visible 2 px focus ring; WCAG AA palette; live regions; no positive tabindex; 200% zoom and 320 px support; static shell plus `<noscript>` notice with no dead controls when JavaScript is off. | PASS |
| III. Performance & Lightweight Footprint | Explicit budgets below; system font stack; no images or web fonts; inline SVG sprite; minimal reset; keyed rendering; no runtime polyfills; `crypto.randomUUID` feature fallback is detection, not a polyfill. | PASS |
| IV. Modular JavaScript Without a Build Step | Native `.mjs` modules; single store owner; pure domain modules; acyclic dependency graph; no `window` globals; no transpilation or bundling. | PASS |
| V. Local-First Data Ownership | Notes and labels stay in browser storage; zero note-content network traffic; JSON export; server sync remains out of scope and would require a MAJOR amendment. | PASS |
| VI. Testable Behavior Without a Test Framework | Pure functions for CRUD, transitions, validation, serialization, search, ordering, and export; `tests/` runner with `console.assert`-style checks; documented smoke tests. | PASS |
| VII. UX Consistency & Immediate Feedback | Every destructive action confirms; save status is announced without blocking; quota and corruption errors include next steps; one stylesheet with documented tokens. | PASS |
| Additional constraints | CSP meta restricts scripts/styles/connections to self; user content is inserted with `textContent`; no `eval`; no secrets beyond the constitution v1.1.0 demo credential allowance; no third-party requests. | PASS |
| Workflow gates | Constitution Check appears in the plan; review checklist and definition of done are documented; exceptions require a sunset condition. | PASS |

**Gate result**: PASS. No violations or temporary exceptions are requested.

## Project Structure

### Documentation (this feature)

```text
specs/001-personal-notes-app/
├── plan.md              # This file
├── research.md          # Phase 0 decisions
├── data-model.md        # Phase 1 entities, validation, transitions
├── quickstart.md        # Phase 1 run and validation guide
├── contracts/
│   ├── ui-contract.md       # Views, components, actions, keyboard, ARIA
│   ├── storage-schema.md    # Persisted and exported data contracts
│   └── module-api.md        # Module boundaries and public function contracts
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Created later by /speckit.tasks
```

### Source Code (repository root)

```text
index.html                 # Single entry document, shell, templates, dialogs
css/
└── styles.css             # Single visual-language stylesheet and token table
js/
├── app.mjs                # Boot, auth gate, view state, composition
├── auth.mjs               # Credential check and session persistence
├── config.mjs             # Palette, limits, schema version, timings
├── errors.mjs             # Typed application errors
├── id.mjs                 # UUID/fallback identifier generation
├── store.mjs              # Single state owner, action queue, persistence
├── events.mjs             # Delegated DOM event wiring
├── storage/
│   ├── index.mjs          # Backend selection, migration, quota mapping
│   ├── local.mjs          # localStorage adapter
│   └── idb.mjs            # IndexedDB adapter
├── domain/
│   ├── notes.mjs          # Pure note CRUD and state transitions
│   ├── labels.mjs         # Pure label operations and validation
│   ├── search.mjs         # Scoping, filtering, ordering
│   ├── validation.mjs     # Field and name validation
│   ├── state.mjs          # Schema serialization, normalization, migration
│   └── export.mjs         # JSON backup document
└── ui/
    ├── render.mjs         # Shell and view rendering
    ├── cards.mjs          # Keyed note-card list
    ├── composer.mjs       # Quick-capture composer
    ├── editor.mjs         # Inline note editor and autosave status
    ├── navigation.mjs     # Header, nav, label list, filter bar
    ├── dialogs.mjs        # Confirmation and label-manager dialogs
    └── dom.mjs            # Small DOM helpers and focus utilities

tests/
├── index.html             # Browser test runner
├── run.mjs                # Node test runner
├── browser.mjs            # Browser runner module
├── assert.mjs             # Framework-free assertions and suite registry
├── notes.test.mjs
├── labels.test.mjs
├── search.test.mjs
├── state.test.mjs
├── store.test.mjs
├── auth.test.mjs
└── export.test.mjs

docs/
└── README.md              # User-facing help, demo-auth caveat, and static-host notes
```

**Structure Decision**: Single static frontend project at the repository root. `index.html` is
the only entry document. `js/` is the native module graph, `css/styles.css` is the only
visual-language stylesheet, and `tests/` is excluded from the shipped payload. `docs/` holds
user-facing help and is not loaded at runtime. There is no backend, database, or build output.

## Phase 0: Research

All technical unknowns are resolved. The user supplied the stack (HTML5, CSS3, vanilla JavaScript,
no frameworks), and the specification plus constitution resolve the remaining choices. No
`NEEDS CLARIFICATION` markers remain.

Key decisions documented in [research.md](./research.md):

1. Native ES modules with a single store owner and pure domain layer.
2. Keyed DOM reconciliation to preserve focus and the open inline editor.
3. Transactional store actions with a serialized save queue.
4. `localStorage` → `IndexedDB` migration with write-verify-remove semantics.
5. Client-side demo authentication with a persistent local session.
6. Scope → color → query search pipeline with a 120 ms debounce.
7. One stylesheet, design tokens, palette classes, and system fonts.
8. Native dialog and form controls for accessibility.
9. Framework-free tests plus manual smoke tests.
10. CSP, `textContent`, and zero network egress for note content.
11. `crypto.randomUUID` with an insecure-context fallback and injectable clock/ID for tests.
12. Stable boot panel and no-JavaScript fallback without a second stylesheet.
13. No view history entries; session re-check on load and `pageshow`.

## Phase 1: Design & Contracts

Generated artifacts:

- [data-model.md](./data-model.md) — note, label, session, persisted state, export document,
  validation rules, invariants, transitions, ordering, and storage thresholds.
- [contracts/ui-contract.md](./contracts/ui-contract.md) — views, components, action attributes,
  keyboard and focus behavior, ARIA roles, empty states, and confirmation copy.
- [contracts/storage-schema.md](./contracts/storage-schema.md) — storage keys, envelope, note and
  label fields, migration, quota handling, corruption recovery, and export JSON.
- [contracts/module-api.md](./contracts/module-api.md) — module boundaries, exports, pure function
  signatures, store actions, storage adapter interface, and test seams.
- [quickstart.md](./quickstart.md) — runnable validation guide and manual smoke scenarios.

The test seams in [contracts/module-api.md](./contracts/module-api.md) enumerate the pure functions.
Each exported pure function receives at least one happy-path check and one edge-case check; the
browser runner is `tests/index.html`, and the Node runner is `tests/run.mjs`.

## Post-Design Constitution Check

*Re-check after Phase 1 design.*

| Gate | Post-design result | Status |
|------|--------------------|--------|
| Zero-framework simplicity | The module graph uses only platform APIs; no dependency was added during design. | PASS |
| Progressive enhancement & accessibility | UI contract defines native controls, focus order, live regions, keyboard paths, and no-JS fallback. | PASS |
| Performance & lightweight footprint | Budget allocation and keyed rendering are part of the design; no images, web fonts, or third-party assets. | PASS |
| Modular JavaScript | Module API contract fixes acyclic boundaries and pure domain seams. | PASS |
| Local-first data ownership | Storage contract is local-only; export is a local download; no network interface exists. | PASS |
| Testable behavior | Every critical domain function has a named test seam and a happy-path plus edge-case check; store actions are testable with fake storage. | PASS |
| UX consistency | One stylesheet, one token set, confirmation and feedback rules are explicit. | PASS |
| Additional constraints | CSP, `textContent`, no `eval`, the ratified v1.1.0 demo credential allowance, and byte budgets are encoded in the design. | PASS |

**Post-design result**: PASS. No new violations, dependencies, or exceptions.

## Complexity Tracking

No constitution violations or temporary exceptions remain. The dual storage path is required by
Principle V, not optional complexity. The keyed renderer is a small in-house DOM utility, not a
framework or virtual DOM. The seeded `admin` / `Admin.123` pair is explicitly permitted by the
constitution v1.1.0 demo credential allowance: it grants no remote access, is shipped in plain text
by design, and the login view states that it is not real security. No migration is required for this
product decision.

**Measured at implementation (2026-11-29)**: JavaScript 50,898 bytes, CSS 8,324 bytes, HTML
1,049 bytes, third-party requests 0. All payload budgets pass (< 51,200 / < 20,480 / < 10,240).
The reduction used only source cleanup and consistent token shortening across `js/` and
`css/styles.css`; no dependency, build step, bundler, or minifier was introduced. Deployment
configuration for GitHub Pages and Vercel is documented in `docs/README.md`.

## Delivery Risks

| Risk | Mitigation |
|------|------------|
| Storage migration loses data if the target write fails | Write to IndexedDB, read back and compare the serialized payload, then remove the local copy; keep the source intact on any failure. |
| Quota failure loses an in-progress edit | Persist before committing store state; keep the editor draft and show an actionable error with retry; never clear the textarea. |
| Full-list re-render destroys focus or the open editor | Keyed card cache; update text and attributes in place; never rebuild an open editor; move cards with `insertBefore`. |
| 1,000-note rendering or search exceeds budget | Reuse card nodes, debounce search at 120 ms, filter/sort pure arrays, avoid per-card listeners via delegation. |
| Accessibility regression in dynamic views | Native controls, explicit focus rules, live regions, keyboard smoke tests, and a manual contrast audit in quickstart. |
| CSP breaks inline behavior | No inline scripts, styles, or event handlers; all behavior in external modules; palette via `data-color` and CSS classes. |
| No-JavaScript dead controls | `#app-root` shows a static, non-interactive boot panel and `<noscript>` notice; no login form or other dead control is exposed without JavaScript. |
| Insecure context lacks `crypto.randomUUID` | Feature-detect and fall back to `crypto.getRandomValues`, then to a timestamp-random identifier; inject IDs in tests. |

## Budget Allocation

| Artifact | Hard budget | Design target |
|----------|-------------|---------------|
| Unminified JavaScript (shipped, tests excluded) | < 50 KB | 32–40 KB |
| Unminified CSS (`css/styles.css`) | < 20 KB | 12–15 KB |
| HTML entry document (`index.html`) | < 10 KB | 6–8 KB |
| Third-party runtime requests | 0 | 0 |
| Search over 1,000 notes | < 300 ms | < 50 ms |
| Main view interactive, cold cache | < 2 s | < 1 s on localhost |
| App-shell layout shift | 0 | 0 |

This is a greenfield feature, so the expected added payload is the full shipped payload. Measure
JavaScript with the constitution command and record the result in the change description:

```bash
find . -name '*.mjs' -not -path './tests/*' -exec cat {} + | wc -c
```

Measure CSS and HTML with `wc -c css/styles.css index.html`. If JavaScript reaches 40 KB (80% of
budget), add a written reduction plan before accepting further growth. No dependency is admitted, so
there is no dependency payload to count. The measured payload is not yet available because this plan
precedes implementation; the implementation change description must record the command output here
and in the release note.

## Implementation Sequence

1. Build the static shell, boot panel replacement, no-JS fallback, tokens, and responsive layout.
2. Implement `config`, `errors`, domain validation, note/label/search functions, and state schema.
3. Implement storage adapters and facade with migration, quota mapping, and corruption handling.
4. Implement the store with the action queue, persistence transaction, and fake-storage tests.
5. Implement auth, login view, session persistence, logout, and route-free view state.
6. Implement keyed cards, composer, inline editor, autosave, and focus management.
7. Implement labels, search, color filters, archive, trash, empty states, and confirmations.
8. Implement export, recovery, error surfaces, and the framework-free test runners.
9. Run budget, accessibility, keyboard, no-JS, quota, corruption, and persistence smoke tests.
