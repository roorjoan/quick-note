# Phase 0 Research: quick-note Personal Notes

**Feature**: `001-personal-notes-app`

**Date**: 2026-11-29

**Status**: Complete. No `NEEDS CLARIFICATION` items remain.

## Research Scope

The user fixed the stack as HTML5, CSS3, and vanilla JavaScript without frameworks. The feature
specification fixes behavior, the constitution fixes governance, and the plan fixes the delivery
boundaries. Research therefore focused on architecture, persistence, rendering, accessibility,
testing, and security decisions rather than technology selection.

## Decisions

### R-001: Native ES modules with a thin composition root

**Decision**: Build the application as native `.mjs` modules loaded by
`<script type="module" src="js/app.mjs">`. `app.mjs` is the composition root. Domain modules are
pure and import only `config.mjs`. UI modules import domain helpers and DOM utilities. Storage
adapters import only `config.mjs` and platform APIs. The store receives a storage adapter rather
than importing a concrete backend.

**Rationale**: This satisfies Principle IV, keeps the graph acyclic, makes domain logic testable
without a browser, and avoids a build step. A single composition root prevents the global mutable
state that a shared `window` object would create.

**Alternatives considered**:

- One large script: rejected because it pollutes scope, is hard to test, and violates the
  constitution's modularity requirement.
- Bundler or transpiler: rejected by Principle IV.
- Framework: rejected by Principle I.

### R-002: Single store owner with transactional actions

**Decision**: `createStore({storage, clock, idFactory})` owns the in-memory data state. Actions are
serialized through a promise queue. Each action computes the next state, serializes it, persists it,
and only then commits the new state and notifies subscribers. On failure, the previous state remains
and the caller receives a typed error. The store is a factory, not a module-level singleton.

**Rationale**: Persist-before-commit prevents the UI from showing a change that was never stored.
Serializing actions prevents two overlapping writes from committing out of order. A factory makes
the store testable with fake storage, a fixed clock, and deterministic IDs.

**Alternatives considered**:

- Optimistic commit then persist: rejected because rollback after a quota failure is complex and can
  leave the UI inconsistent with storage.
- Per-field persistence: rejected because a note is one unit and partial writes would complicate
  recovery.
- Module-level singleton state: rejected by the constitution's state-ownership rule.

### R-003: Keyed DOM rendering, not full re-render

**Decision**: Render the shell once. Maintain a `Map` of note ID → card element. On data changes,
create missing cards, update text and attributes in place, remove absent cards, and reorder existing
nodes with `insertBefore`. Never rebuild an open inline editor. Use `<template>` elements in
`index.html` and fill user data with `textContent`. Use event delegation on the app root.

**Rationale**: Full re-rendering would destroy focus, the open editor, and scroll position, and
would be wasteful at 1,000 notes. Keyed rendering preserves focus and keeps search and filtering
fast without a framework or virtual DOM.

**Alternatives considered**:

- Full re-render on every state change: rejected for focus loss and performance.
- Virtual DOM library: rejected by Principle I.
- Per-card event listeners: rejected for memory and complexity; delegation is simpler and survives
  card reuse.

### R-004: Dual storage with a one-way escalation

**Decision**: Use `localStorage` key `quicknote.data.v1` for the session flag and for note data
while the serialized dataset is below 1,000,000 UTF-8 bytes and the note count is below 500. Above
either threshold, use IndexedDB database `quicknote`, version 1, object store `state`, key `app`.
Store a backend marker in `quicknote.backend.v1`. Never downgrade from IndexedDB to `localStorage`.
The session flag remains in `localStorage` regardless of the note backend.

**Rationale**: The constitution requires `localStorage` as the default and `IndexedDB` above the
thresholds. A one-way escalation avoids oscillating between backends as notes are added and
removed. Keeping the session flag local keeps authentication independent of the note store.

**Alternatives considered**:

- `localStorage` only: rejected because it cannot satisfy the threshold requirement and has a small
  quota.
- `IndexedDB` only: rejected because the constitution names `localStorage` as the default below the
  thresholds.
- Per-note IndexedDB records: rejected as unnecessary complexity for a single-user app; a single
  serialized state is atomic and easy to migrate.
- Downgrade when the dataset shrinks: rejected to avoid migration churn and data-loss risk.

### R-005: Verified write-migrate-remove sequence

**Decision**: When escalation is required, write the serialized state to IndexedDB, read it back,
compare the raw payload, set the backend marker, and only then remove the `localStorage` copy. If
any step fails, keep the local copy, remove the incomplete IndexedDB copy where possible, and
surface a migration error. The app continues on the last known-good backend.

**Rationale**: A migration is the highest-risk data operation in the app. Write-verify-remove
ensures the source remains until the destination is proven readable.

**Alternatives considered**:

- Copy then delete without verification: rejected because a partial IndexedDB write could lose
  notes.
- Dual-write indefinitely: rejected because it doubles quota pressure and creates divergence.

### R-006: Client-side demo authentication with a persistent local session

**Decision**: Compare the submitted username and password exactly against `admin` and `Admin.123`
in `auth.mjs`. On success, write
`{"authenticated":true,"establishedAt":"<ISO>"}` to `localStorage` under
`quicknote.session.v1`. On load, require `authenticated === true`. Logout removes the key. No expiry
and no server call. The login view documents that this is a local demo and not real authentication.

**Rationale**: The specification requires a seeded single user, a session that survives reload and
browser restart, and no server. Hashing the password would not add real security because the check
and the notes are both client-side, while adding asynchronous complexity.

**Alternatives considered**:

- Hash the password with Web Crypto: rejected because it provides no meaningful protection when the
  notes are plaintext in the same origin and the hash is shipped in client code.
- `sessionStorage`: rejected because it would not survive a browser restart, contrary to the
  documented session choice.
- Server-side authentication: out of scope and incompatible with the local-only release.

### R-007: Inline editor with local draft and flush-on-close

**Decision**: Opening a note expands its card in place into an editor. Only one editor is open at a
time; opening another saves and collapses the current one. The editor owns a local draft, autosaves
after 500 ms of inactivity, flushes on close, and returns focus to the card. Structural actions
(pin, archive, trash) flush the draft first. The quick-capture composer appears on Main only.

**Rationale**: The clarification chose inline editing. A local draft keeps typing responsive while
persistence happens asynchronously. Flushing before structural actions prevents losing text when a
note moves to another view.

**Alternatives considered**:

- Modal editor: rejected by the clarification.
- Editing directly in the store on every keystroke: rejected because persistence would lag and a
  failed write could desynchronize the input.
- Multiple simultaneous editors: rejected for focus ambiguity and layout complexity.

### R-008: Scope → color → query search pipeline

**Decision**: Compute visible notes in this order: view scope (active, archived, trashed, or active
plus label), color filter, trimmed case-insensitive substring query over title and content, pinned
partition where applicable, then sort by modified time descending and ID ascending. Debounce search
input at 120 ms. Navigation resets query and color filter. Empty or whitespace-only query applies no
filter. Use `toLowerCase()` rather than locale-aware casing for deterministic behavior.

**Rationale**: The order matches the specification's composition rule and makes the result set easy
to test. The 120 ms debounce stays well inside the 300 ms target while avoiding a render on every
keystroke.

**Alternatives considered**:

- Fuzzy or tokenized search: out of scope and harder to predict.
- Search across all states: rejected by the scoped-search requirement.
- No debounce: possible, but a small debounce reduces work at 1,000 notes without perceptible delay.

### R-009: Native controls and explicit focus management

**Decision**: Use native `button`, `a`, `input`, `textarea`, `fieldset`, `legend`, radio inputs,
checkboxes, and `<dialog>`. Use `showModal()` for confirmation and label-management dialogs, focus
Cancel by default for destructive confirmations, and restore focus to the trigger on close. Use
`aria-live="polite"` for save status and `role="alert"` for errors. Use `aria-current="page"` for
the active view, `aria-pressed` for toggles, and visually hidden labels where needed. No positive
tabindex.

**Rationale**: Native elements provide keyboard behavior, focus handling, and screen-reader
semantics without custom code. Explicit focus rules prevent the dynamic list from losing the user's
place.

**Alternatives considered**:

- Custom modal built from `div`s: rejected because a correct focus trap is easy to get wrong and
  duplicates `<dialog>`.
- `window.confirm` and `window.prompt`: rejected because they are unstyled, inconsistent across
  browsers, and not suitable for the required named confirmations.
- `aria-label` on non-interactive containers: rejected in favor of real controls.

### R-010: One stylesheet with documented tokens and palette classes

**Decision**: Use `css/styles.css` as the only visual-language stylesheet. Declare colors, spacing,
radii, shadows, and type sizes as custom properties in `:root` with a token table at the top. Use
`data-color` attributes and palette classes for note backgrounds, never inline styles. Use a system
font stack, a minimal reset, CSS Grid for the note list, and `:focus-visible` for focus rings.

**Rationale**: One stylesheet satisfies Principle VII and keeps the CSS budget predictable. Palette
classes avoid inline styles that CSP would block. A system font stack removes a network request and
a layout shift. New components reuse existing tokens; a new visual pattern requires a documented
rationale in this plan.

**Alternatives considered**:

- Utility-first CSS: rejected as bloat and a second visual language.
- CSS framework: rejected by Principle I.
- Inline style attributes for note colors: rejected because `style-src 'self'` blocks them and they
  bypass the token system.

### R-011: Framework-free assertion runner with shared suites

**Decision**: `tests/assert.mjs` provides `test`, `assertEqual`, `assertDeepEqual`, `assertTrue`,
`assertThrows`, and `assertRejects`. Suites export `registerTests()` or are imported by both
`tests/run.mjs` (Node, built-in modules only) and `tests/browser.mjs` (browser). The Node runner
sets a non-zero exit code on failure; the browser runner renders a pass/fail summary. Suites cover
notes, labels, search, state, store orchestration, auth validation, and export. Every exported pure
function has at least one happy-path check and one edge-case check for empty, invalid, or boundary
input.

**Rationale**: This meets Principle VI without a framework. The same suites run in both
environments, so domain behavior is verified quickly in Node and in the real browser when needed.
Tests are excluded from the shipped payload.

**Alternatives considered**:

- A test framework: rejected by the constitution and the 50 KB budget.
- Browser-only tests: rejected because they are slower and harder to run in CI.
- No automated checks: rejected by Principle VI.

### R-012: CSP, textContent, and zero network egress

**Decision**: Add a CSP meta tag:
`default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none';
object-src 'none'; base-uri 'none'; form-action 'self'`. Load only same-origin modules and styles.
Insert all user text with `textContent`; use `<template>` cloning for structure. Do not use
`innerHTML`, `outerHTML`, `insertAdjacentHTML`, `eval`, or `new Function`. Export with a local
`Blob` download.

**Rationale**: This blocks injected scripts, inline handlers, and network exfiltration while
keeping the app dependency-free. `textContent` is the simplest correct defense against note-content
XSS.

**Alternatives considered**:

- Sanitizer library: rejected as a dependency and unnecessary for plain text.
- `innerHTML` with escaping: rejected because escaping is easy to get wrong and `textContent` is
  safer.
- No CSP: rejected by the constitution's additional constraints.

### R-013: Injectable IDs and clock with insecure-context fallback

**Decision**: `createId()` uses `crypto.randomUUID()` when available, otherwise
`crypto.getRandomValues()` hex, otherwise a timestamp plus random suffix. Domain functions accept
`id` and `now` from the caller; the store injects `createId` and `clock` by default. Timestamps are
UTC ISO 8601 strings.

**Rationale**: `crypto.randomUUID()` requires a secure context; a local HTTP server on a LAN may not
provide one. The fallback keeps the app usable without weakening the normal path. Injection makes
tests deterministic.

**Alternatives considered**:

- UUID library: rejected as a dependency.
- `Math.random()` only: rejected for collision risk and weaker entropy.
- `Date.now()` IDs: rejected because two notes created in the same millisecond would collide.

### R-014: Boot shell, no-JS fallback, and first paint

**Decision**: `index.html` contains a static top bar, a visible `#app-root` with a static `#boot`
panel in the main region, and a `<noscript>` notice. The boot panel is non-interactive, explains
that JavaScript is required, and reserves the main region. `app.mjs` replaces the boot panel with
the login view or the authenticated app. The top bar and main-region origin stay fixed, so the shell
does not jump when the app appears. No second stylesheet is used.

**Rationale**: This satisfies progressive enhancement without inline styles or a `noscript.css`
file that would conflict with the single-stylesheet rule. A non-interactive boot panel prevents dead
controls when JavaScript is unavailable and reserves space for the dynamic content, avoiding a
layout shift. Keeping the top bar and main region stable preserves first meaningful paint.

**Alternatives considered**:

- Visible login form without JavaScript: rejected because it would be a dead control.
- Hidden app root plus a removable intro panel: rejected because removing the intro can shift the
  shell; a reserved, replaced boot panel is stable.
- Inline `<style>` in `<noscript>`: rejected by CSP.
- Separate `noscript.css`: rejected to preserve one visual-language stylesheet.

### R-015: Last-write-wins across tabs and explicit recovery

**Decision**: Do not listen for `storage` events and do not attempt live cross-tab synchronization.
The last write wins; another tab sees changes after reload or view refresh. On corrupt data, show a
recovery panel with Retry and Reset local data; never overwrite automatically. On a schema version
newer than supported, fail safely with a message. On quota failure, keep the editor draft, show
export/delete guidance, and allow retry.

**Rationale**: The specification documents last-write-wins and excludes live sync. Recovery without
automatic overwrite protects the user's data. Quota guidance turns a technical failure into an
actionable next step.

**Alternatives considered**:

- `BroadcastChannel` or `storage`-event sync: rejected as scope creep and conflict-resolution
  complexity.
- Automatic reset on corrupt data: rejected because it destroys recoverable data.
- Silent truncation on quota: rejected by Principle VII.

### R-016: No view history, session re-check on restore

**Decision**: View navigation does not push browser history entries. On every load and on
`pageshow`, including a back-forward cache restore, re-check the session flag before rendering note
content. If the session was cleared externally, remove note content from the DOM and show the login
view. Do not delete notes. Do not use `history.pushState` or URL routes for views.

**Rationale**: The specification requires that Back and Forward never display note content without
an active session and never contradict the visible view. With no view history entries, Back and
Forward cannot resurrect a stale note view; the `pageshow` re-check covers a restored page whose
session was removed in another tab or by site-data controls.

**Alternatives considered**:

- Hash or path routing per view: rejected as unnecessary for a single-page local app and adds
  history states that must be guarded.
- Relying only on load-time checks: rejected because a bfcache restore does not always reload.
- Clearing note data on logout only: rejected because an external session removal would not trigger
  logout in an already-open page.

## Resolved Unknowns

| Item | Resolution |
|------|------------|
| Framework or library | None; platform APIs only. |
| Build step | None; native ES modules served as files. |
| Storage backend | `localStorage` below thresholds; `IndexedDB` above; verified migration. |
| Authentication | Seeded client-side credential; persistent local session; demo-only. |
| Editor presentation | Inline expansion per the clarification. |
| Search behavior | Scoped, case-insensitive substring with 120 ms debounce. |
| Test approach | Framework-free assertions in `tests/`, Node and browser runners. |
| Accessibility approach | Native controls, `<dialog>`, focus rules, live regions, AA palette. |
| Browser baseline | Current and previous Chrome/Firefox/Safari/Edge; iOS Safari 16+. |
| History and session restore | No view history entries; session is re-checked on load and `pageshow`. |
| Deployment | Static HTTP host; `file://` unsupported. |

## Open Questions

None. The plan can proceed to task generation.
