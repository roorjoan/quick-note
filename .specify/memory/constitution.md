# quick-note Constitution

quick-note is a lightweight note-taking web application built with vanilla HTML, CSS, and
JavaScript. It has no framework, no build step, and no external runtime dependencies unless a
dependency is strictly unavoidable and explicitly justified under the process in Principle I.

## Core Principles

### I. Zero-Framework Simplicity (NON-NEGOTIABLE)

Every feature MUST be implementable with standard browser platform APIs. The following are
prohibited: React, Vue, Svelte, Angular, jQuery, Lodash, date libraries, state-management
libraries, CSS frameworks, and any equivalent utility or component library. Code MUST use native
DOM APIs, ES modules, and CSS custom properties instead.

- A proposed dependency MUST be justified in writing against the cost of maintaining equivalent
  functionality in-house. The justification MUST state: (a) the capability gap, (b) the estimated
  in-house implementation and maintenance cost, (c) the added payload in KB, and (d) the exit
  strategy if the dependency is later removed.
- An admitted dependency MUST be vendored into the repository, pinned to an exact version, license
  compatible, and counted against the JavaScript budget in Principle III. Loading scripts or styles
  from a CDN at runtime is forbidden.
- A dependency MUST NOT introduce a build, transpilation, or bundling step. Principle IV applies
  without exception.
- Browser APIs that are experimental or not in the documented support baseline MUST NOT be used
  without a documented fallback.

**Rationale**: The product's value is a small, durable, auditable tool that keeps working for
years without tooling churn. Every dependency is a permanent maintenance and security liability
that competes directly with that value.

### II. Progressive Enhancement & Accessibility

Semantic HTML is mandatory. Interactive behavior MUST be layered on top of markup that is
meaningful on its own.

- Controls MUST be native elements: `button` for actions, `a` for navigation, `input`/`textarea`
  with associated `label` for input, `dialog` for modal confirmation. A `div` or `span` MUST NOT
  carry a click handler or act as a control.
- Every interactive component MUST be reachable with `Tab`, operable with `Enter` and `Space`
  where applicable, and dismissible with `Escape` when it overlays content. Focus MUST be visible
  at all times with an outline of at least 2 CSS pixels and at least 3:1 contrast against the
  adjacent background.
- Positive `tabindex` values are forbidden. Focus order MUST follow DOM order.
- Text MUST meet WCAG 2.1 AA contrast: at least 4.5:1 for normal text and 3:1 for large text,
  icons, borders of controls, and focus indicators.
- ARIA attributes MUST be used only where native semantics are insufficient. ARIA MUST NOT
  override or contradict native semantics, and every ARIA role MUST be paired with the required
  states and properties. Dynamic status and error messages MUST be announced through a live region.
- With JavaScript disabled, the app MUST still render its semantic shell, readable content, and a
  `<noscript>` notice explaining that note creation and editing require JavaScript. A blank page,
  an unusable control, or a silent failure is a defect.
- Motion MUST respect `prefers-reduced-motion`. Text MUST remain usable at 200% zoom and at a
  320 CSS pixel viewport width without horizontal scrolling of body content.

**Rationale**: Accessibility and progressive enhancement are correctness properties, not polish.
A note app that cannot be read or operated by keyboard and assistive technology fails its users
regardless of how small it is.

### III. Performance & Lightweight Footprint

The total shipped, unminified JavaScript payload MUST stay under 50 KB. The budget covers all
runtime `.mjs` files served to the browser and excludes files under `tests/`.

- Payload is measured with `find . -name '*.mjs' -not -path './tests/*' -exec cat {} + | wc -c`
  and the result MUST be recorded in the feature plan and in the change description. Reaching
  40 KB (80% of budget) requires a written reduction plan before further growth is accepted.
- CSS MUST avoid heavy resets, utility-class bloat, and duplicated rule sets. Only a documented
  base layer of at most 2 KB is permitted; all other rules MUST serve a named component or layout.
- Images and fonts MUST be optimized or avoided. The default is a system font stack with no web
  font request. Raster images MUST declare intrinsic `width` and `height` (or `aspect-ratio`),
  use a modern format, and lazy-load below the fold. Decorative imagery SHOULD be CSS or inline SVG.
- First meaningful paint MUST occur without layout shifts. Space for dynamic content MUST be
  reserved before JavaScript runs. The layout MUST NOT depend on network responses.
- No runtime polyfills unless a specific, documented browser requirement demands one. The
  requirement, the affected browsers, and the removal condition MUST be recorded in the plan.

**Rationale**: A note app should open instantly and stay open on modest hardware. Byte budgets are
the only reliable defense against incremental bloat, and layout stability is part of perceived speed.

### IV. Modular JavaScript Without a Build Step

Code MUST be organized into ES modules loaded natively, using `.mjs` files and/or
`<script type="module">`. There is no transpilation, bundling, minification, or code-generation step.

- Responsibilities MUST be separated into distinct modules: `storage` (persistence adapters and
  serialization), `notes` (note operations and validation), `render` (DOM construction), `events`
  (event handling and wiring), and an entry module that composes them.
- Modules MUST use named exports. Default exports are permitted only for a module's single public
  entry point. Each module MUST export pure, testable functions wherever the logic does not require
  DOM or storage access.
- Global namespace pollution is forbidden. Assigning to `window`, using implicit globals, or
  sharing mutable state through module-level singletons that any module can mutate is a violation.
  State MUST be owned by one module and passed explicitly, or exposed through a documented API.
- The import graph MUST be acyclic. Allowed dependency direction is entry → events/render → notes →
  storage. Domain modules MUST NOT import DOM or rendering modules.
- Domain logic MUST NOT read `window`, `document`, `localStorage`, or `indexedDB` directly; those
  accesses belong in adapters that can be replaced with in-memory fakes in tests.
- Modules MUST be served as-is over HTTP from a static host. Supporting `file://` URLs is not
  required and MUST be documented as a limitation if asked.

**Rationale**: Native ES modules provide the structure benefits of a build system without its
toolchain, configuration drift, or supply-chain surface.

### V. Local-First Data Ownership

All notes MUST be stored client-side using `localStorage` or `IndexedDB`. Note content MUST NOT be
transmitted to a server by default, and no analytics, telemetry, or remote logging may include note
content or derived note metadata.

- `localStorage` is the default store for settings and note collections below 1 MB serialized and
  500 notes. `IndexedDB` MUST be used when either threshold is exceeded or when the stored schema
  requires indexed queries. Migrating between stores MUST be a versioned, idempotent operation.
- The persisted schema MUST carry a version number and a documented migration path. Reading data
  written by a newer schema version MUST fail safely with a user-visible message rather than
  corrupting or discarding data.
- Export MUST produce plain JSON that round-trips losslessly (schema version, export timestamp, and
  all note fields) and MAY additionally produce Markdown for readability. Import MUST validate the
  payload, report how many notes were accepted or rejected, and MUST NOT silently overwrite
  existing notes; the user MUST choose merge or replace, with replace requiring confirmation.
- Any future synchronization, account, or server-backed feature requires a MAJOR constitution
  amendment under Governance before design work begins.

**Rationale**: Users trust a note tool with personal content. Local-only storage is a privacy
guarantee and removes an entire class of availability and breach risk.

### VI. Testable Behavior Without a Test Framework

Critical logic MUST be isolated in pure functions that can be verified without a test framework.
This includes note create/read/update/delete, storage serialization and migration, search
filtering, sorting, and input validation.

- Pure functions MUST accept all inputs as arguments and return results without side effects. Time,
  identifiers, and randomness MUST be injectable so results are deterministic.
- The `tests/` directory MUST contain dependency-free checks written with `console.assert`-style
  assertions. A `tests/index.html` runner MUST execute them in the browser and print a pass/fail
  summary; a Node-compatible entry point using only built-in modules MAY be provided.
- Every exported pure function MUST have at least one happy-path check and one edge-case check
  (empty input, invalid input, or boundary value). A failing check MUST identify the function and
  the expected versus actual value.
- Test files MUST NOT be loaded by the application at runtime and MUST NOT count toward the
  JavaScript budget.
- Every feature that changes UI, storage, or note behavior MUST include documented manual smoke
  test steps: the action, the expected result, and the recovery step if it fails. These steps MUST
  live with the feature documentation and be updated in the same change.

**Rationale**: A framework-free stack still needs verification. Pure functions plus a tiny assertion
runner deliver most of the value of a test suite at zero dependency and zero build cost.

### VII. UX Consistency & Immediate Feedback

Every destructive action MUST require confirmation. Every save MUST produce visible, non-blocking
feedback. Errors MUST be actionable.

- Delete and "clear all" MUST open a confirmation that names the affected note or count and states
  the consequence. "Clear all" MUST require an explicit second step (typed confirmation or a
  distinct destructive button), not a single click on the same control.
- Save feedback MUST appear in a persistent status region with `aria-live="polite"` within 100 ms of
  the write completing, and MUST NOT block editing or steal focus. Autosave, if used, MUST debounce
  for no more than 500 ms and MUST surface failures.
- Error states MUST be shown in the UI with a cause and a next step. A storage quota failure, for
  example, MUST say that storage is full, suggest exporting and deleting notes, and preserve the
  unsaved content in the editor.
- The UI MUST follow a single visual language defined in one stylesheet, `css/styles.css`. All
  colors, spacing, radii, font sizes, and shadows MUST be declared as custom properties in `:root`
  and documented in a token table at the top of that file. Hard-coded values outside the token
  block are permitted only for one-off geometry that has no design meaning.
- New components MUST reuse existing tokens and interaction patterns. A new pattern requires a
  documented rationale in the feature plan.

**Rationale**: Consistency is what makes a small app feel finished, and immediate feedback is what
makes local-first storage trustworthy to a non-technical user.

## Additional Constraints

### Technology Baseline

- HTML5, CSS3, and ECMAScript 2022 modules. No server-side runtime, database, or API is part of
  the product. Deployment target is any static file host.
- Supported browsers: the current and previous major versions of Chrome, Firefox, Safari, and Edge,
  plus Safari on iOS 16 and later. Features outside this baseline require a documented fallback or
  an amendment.
- The repository layout is fixed at the top level: `index.html`, `css/`, `js/`, `tests/`, and
  `docs/`. Feature specifications live under `specs/`.

### Budgets and Security

- Runtime budgets: JavaScript under 50 KB unminified, CSS under 20 KB unminified, HTML entry
  document under 10 KB, and zero third-party network requests at runtime.
- A Content-Security-Policy meta tag MUST restrict scripts, styles, and connections to `'self'`.
  `unsafe-inline` and `unsafe-eval` are forbidden.
- User-supplied note content MUST be inserted with `textContent` or an equivalent escaping path.
  Assigning untrusted content to `innerHTML`, `outerHTML`, or `insertAdjacentHTML` is forbidden.
  `eval`, `new Function`, and dynamic script injection are forbidden.
- No secret, token, or credential may be committed. There are no secrets in a local-only app; if
  one appears to be required, the feature is out of scope under Principle V.
- **Demo credential allowance (ratified 2026-11-29, constitution v1.1.0)**: The seeded local
  credential `admin` / `Admin.123` MAY be committed as a plain-text fixture. It is not a secret: it
  grants access only to demo notes stored in the same browser profile, is never transmitted or used
  for remote authentication, and is explicitly disclosed in the login view and feature spec. This
  is the sole permitted allowance to the preceding rule and MUST NOT be extended to any real secret,
  token, remote credential, or account system. Adding server-backed authentication or accounts
  still requires a MAJOR amendment under Governance. This allowance is part of the rule itself, not
  a temporary exception under Governance, so no sunset condition applies; a future release that
  introduces real authentication MUST remove this allowance in the same amendment.

### Dependency Admission

A dependency request MUST be recorded in the feature plan with the four justification points from
Principle I, the measured payload, and the license. It is accepted only when the justification is
approved in review and the budgets in this section still hold. Rejected requests MUST leave a note
in the plan so the decision is not relitigated without new evidence.

## Development Workflow & Quality Gates

### Before Implementation

Every feature specification and plan MUST include a Constitution Check section that maps each
affected principle to a concrete compliance statement or a recorded exception. A plan that leaves a
principle unaddressed for an affected area is incomplete.

The plan MUST state: the JavaScript and CSS bytes the feature is expected to add, the accessibility
impact and keyboard path, the storage schema change and migration, the pure functions to be added
and their checks, and the manual smoke test steps.

### During Review

Reviewers MUST verify:

- No prohibited framework, library, CDN reference, or build step was introduced.
- The byte budget still holds, with the measured command output included in the change description.
- New controls are native, keyboard-operable, visibly focused, and meet contrast requirements.
- Destructive actions confirm, saves announce, and errors state a next step.
- Domain logic is pure and free of direct DOM or storage access.
- `tests/` checks cover the new pure functions, and smoke test steps are current.

A change that violates a principle MUST be blocked. The only alternative is an exception recorded
under Governance with a sunset condition; an undocumented violation is never acceptable.

### Definition of Done

A feature is done only when all of the following are true: the Constitution Check is complete and
passes; byte and contrast measurements are recorded; pure-function checks pass in the browser
runner; manual smoke test steps have been executed and documented; no placeholder tokens or dead
code remain; and the user-visible behavior matches the specification.

### Release

Releases are static deployments tagged with a semantic version. The release note MUST include the
measured JavaScript payload and a summary of any constitution exceptions that remain open. There is
no rollback infrastructure beyond redeploying the previous tag, so a release MUST NOT ship with an
open exception that affects data integrity.

## Governance

The constitution supersedes all other practices. When a plan, specification, task list, or code
review conflicts with it, the constitution wins and the conflicting artifact MUST be revised.

**Amendment procedure**

1. Propose the change with `/speckit.constitution`, including the rationale, the affected
   principles, the impact on existing code and data, and the migration steps.
2. Classify the version bump using the policy below and update the version and date lines.
3. Review the diff against the current constitution; approval requires explicit sign-off on the
   impact analysis.
4. Apply the amendment and record any required migration as follow-up work in the same change.
5. Remove the Sync Impact Report before committing the amended constitution.

**Versioning policy**

- MAJOR: removal or redefinition of a principle, a change that makes existing compliant code
  non-compliant, or the introduction of server-backed sync.
- MINOR: a new principle or section, or materially expanded mandatory guidance.
- PATCH: clarification, wording, or typo fixes that do not change requirements.

**Compliance review**

Every feature specification, plan, and implementation MUST pass a Constitution Check before it is
accepted. Reviewers are responsible for enforcing the gates in Development Workflow & Quality
Gates. Non-compliance is a defect, not a style preference.

**Exceptions**

If a principle cannot be satisfied, the change MUST record a temporary exception containing: the
principle and requirement, the technical reason, the scope of impact, the approver, and a sunset
condition (a date or a triggering event). Exceptions without a sunset condition are invalid.
Exceptions are listed in the feature plan and summarized in the release note, and MUST be removed
or renewed before the sunset condition passes.

**Authority and location**

This constitution lives at `.specify/memory/constitution.md` and is the single source of
non-negotiable rules. It MUST be updated through `/speckit.constitution` whenever principles
evolve. Feature-level guidance is produced per feature under `specs/<feature>/` and MUST NOT
restate or weaken the rules defined here.

**Version**: 1.1.0 | **Ratified**: 2026-11-29 | **Last Amended**: 2026-11-29
