# Module API Contract: quick-note Personal Notes

**Feature**: `001-personal-notes-app`

**Date**: 2026-11-29

**Scope**: This contract fixes the module boundaries, public exports, dependency direction, state
shape, store actions, storage adapter interface, and test seams. It is the implementation contract
for `js/` and `tests/`.

## Dependency Direction

```text
app.mjs
├── auth.mjs
├── events.mjs
├── storage/index.mjs ──► storage/local.mjs, storage/idb.mjs
├── store.mjs ──────────► domain/*, config.mjs, errors.mjs, id.mjs
└── ui/render.mjs ──────► ui/*, domain/*, config.mjs

domain/* ───────────────► config.mjs, errors.mjs (pure; no DOM, storage, timers, or random)
ui/* ──────────────────► domain/*, config.mjs, ui/dom.mjs (no persistence)
storage/* ─────────────► config.mjs, errors.mjs (no domain imports)
id.mjs ────────────────► platform crypto only (no other app modules)
```

Rules:

- The graph is acyclic.
- The store is the composition point between the pure domain and the storage adapters. Storage
  adapters do not import domain modules, and domain modules do not import storage.
- Domain modules are pure. They receive `now` and `id` as arguments; they never call `Date.now()`,
  `crypto`, `localStorage`, `indexedDB`, or the DOM.
- UI modules render and read DOM values; they never write storage.
- The store owns data state and persistence orchestration. It receives a storage adapter and never
  touches the DOM.
- `events.mjs` maps DOM actions to controller methods. It does not persist or mutate state directly.
- `app.mjs` is the only composition root. No module assigns to `window`.

## Configuration (`js/config.mjs`)

Exports constants only:

```js
export const SCHEMA_VERSION = 1;
export const PALETTE = Object.freeze({ default: '#FFFFFF', red: '#F28B82', /* ... */ });
export const COLOR_IDS = Object.freeze(['default', 'red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'pink', 'gray']);
export const LIMITS = Object.freeze({ title: 200, content: 20000, labelName: 50 });
export const STORAGE = Object.freeze({ localKey: 'quicknote.data.v1', markerKey: 'quicknote.backend.v1', sessionKey: 'quicknote.session.v1', maxNotes: 500, maxBytes: 1_000_000 });
export const TIMING = Object.freeze({ autosave: 500, search: 120, status: 4000 });
```

No module mutates these objects.

## Errors (`js/errors.mjs`)

```js
export class AppError extends Error { constructor(message, code) { ... } }
export class ValidationError extends AppError { constructor(field, message) { ... } }
export class QuotaError extends AppError { ... }
export class StorageUnavailableError extends AppError { ... }
export class CorruptDataError extends AppError { ... }
export class UnsupportedSchemaError extends AppError { ... }
export class MigrationError extends AppError { ... }
export class SessionError extends AppError { ... }
```

Errors carry a stable `code` and a user-safe `message`. They never contain note content.

## Identifiers (`js/id.mjs`)

```js
export function createId() -> string;
```

- Uses `crypto.randomUUID()` when available.
- Falls back to 16 random bytes from `crypto.getRandomValues()` rendered as hex.
- Falls back to a timestamp plus a random suffix when Web Crypto is unavailable.
- The function is injectable at the store boundary; domain modules never call it.
- IDs are opaque strings. Tests pass deterministic IDs instead of calling this module.

## Authentication (`js/auth.mjs`)

```js
export function validateCredentials(username, password) -> boolean;
export function createAuth({ storage = localStorage, clock = () => new Date().toISOString() } = {}) -> {
  isAuthenticated(): boolean,
  login(username, password): void,   // throws SessionError on failure or storage error
  logout(): void
};
```

- `validateCredentials` is pure and compares exactly with `admin` / `Admin.123`.
- `createAuth` reads, writes, and removes the session key. A malformed record is treated as
  unauthenticated.
- `login` writes `{ authenticated: true, establishedAt: clock() }` and throws on failure.
- `logout` removes the key; it never deletes notes.

## Storage Adapters (`js/storage/`)

### Local adapter

```js
export function createLocalAdapter({ storage = localStorage } = {}) -> {
  read(key): string | null,
  write(key, value): void,
  remove(key): void,
  isAvailable(): boolean
};
```

- Wraps `getItem`, `setItem`, and `removeItem`.
- Maps quota and availability exceptions to `QuotaError` or `StorageUnavailableError`.

### IndexedDB adapter

```js
export function createIdbAdapter({ indexedDB = globalThis.indexedDB } = {}) -> {
  read(key): Promise<string | null>,
  write(key, value): Promise<void>,
  remove(key): Promise<void>,
  isAvailable(): Promise<boolean>
};
```

- Database `quicknote`, version 1, object store `state`.
- `write` resolves only after the transaction commits.
- `read` rejects with `StorageUnavailableError` if the database cannot be opened.

### Storage facade

```js
export function createStorage({ local, idb, markerStore = localStorage } = {}) -> {
  loadRaw(): Promise<{ raw: string | null, backend: 'local' | 'idb' }>,
  saveRaw(raw, { noteCount }): Promise<{ backend: 'local' | 'idb' }>,
  clear(): Promise<void>,
  getBackend(): 'local' | 'idb'
};
```

- `loadRaw` honors the marker. If the marker is `idb`, it reads only IndexedDB. A missing or
  unreadable IndexedDB value raises a recovery error; a stale local copy is never read automatically.
- `saveRaw` writes to the current backend. If the current backend is local and `noteCount >= 500`
  or the UTF-8 byte length of `raw` is `>= 1_000_000`, it runs the migration protocol first.
- `saveRaw` never downgrades from IndexedDB.
- `clear` removes the local data key, the IndexedDB value, and the marker.

## Domain (`js/domain/`)

### Validation (`validation.mjs`)

```js
export function trimText(value) -> string;
export function isValidColor(value) -> boolean;
export function validateNoteInput({ title, content, color, labelIds }, labels) -> {
  ok: boolean,
  errors: Array<{ field: string, message: string }>,
  value: { title: string, content: string, color: string, labelIds: string[] }
};
export function validateLabelName(name, labels, { excludeId = null } = {}) -> {
  ok: boolean,
  error: string | null,
  value: string
};
```

### Notes (`notes.mjs`)

```js
export function createNote(input, { id, now }) -> Note;
export function updateNote(note, patch, now) -> Note;
export function pinNote(note, now) -> Note;
export function unpinNote(note, now) -> Note;
export function archiveNote(note, now) -> Note;
export function unarchiveNote(note, now) -> Note;
export function trashNote(note, now) -> Note;
export function restoreNote(note, now) -> Note;
export function removeNote(notes, id) -> Note[];
export function normalizeNote(note, { labels, now }) -> Note;
export function noteDisplayName(note, max = 60) -> string;
export function sortNotes(notes) -> Note[];
export function partitionNotes(notes) -> { pinned: Note[], others: Note[] };
```

All functions return new objects/arrays and never mutate inputs. Invalid transitions return the
original note or throw `ValidationError`; the store maps that to a user error.

### Labels (`labels.mjs`)

```js
export function createLabel(name, { id, now }) -> Label;
export function renameLabel(label, name) -> Label;
export function deleteLabel(labels, notes, id) -> { labels: Label[], notes: Note[], affected: number };
export function assignLabels(note, labelIds) -> Note;
export function labelsForNote(note, labels) -> Label[];
export function sortLabels(labels) -> Label[];
```

`deleteLabel` removes the ID from every note and returns the affected note count.

### Search (`search.mjs`)

```js
export function normalizeQuery(query) -> string;
export function matchesQuery(note, query) -> boolean;
export function filterByScope(notes, view) -> Note[];
export function filterByColor(notes, color) -> Note[];
export function filterByLabel(notes, labelId) -> Note[];
export function applyFilters(notes, { query, colorFilter }) -> Note[];
export function visibleNotes(notes, view) -> Note[];
export function sortForView(notes, view) -> Note[];
```

- `normalizeQuery` trims and lowercases.
- `matchesQuery` checks title and content with `includes`.
- `visibleNotes` applies scope, label, color, and query, then sorts.
- `view` is `{ name, labelId, query, colorFilter }`.

### State (`state.mjs`)

```js
export function createEmptyState() -> PersistedState;
export function serializeState(state) -> string;
export function deserializeState(raw) -> { state: PersistedState, repairs: string[] };
export function migrateState(state) -> PersistedState;
export function normalizeState(state) -> { state: PersistedState, repairs: string[] };
export function shouldEscalate(state) -> boolean;
export function byteLength(text) -> number;
```

- `deserializeState` parses JSON, checks the schema version, migrates, and normalizes.
- `deserializeState` throws `CorruptDataError` or `UnsupportedSchemaError`.
- `shouldEscalate` returns `state.notes.length >= 500 || byteLength(serializeState(state)) >= 1_000_000`.

### Export (`export.mjs`)

```js
export function buildExportDocument(state, now) -> ExportDocument;
export function exportFilename(now) -> string; // quick-note-backup-YYYY-MM-DD.json
```

## Store (`js/store.mjs`)

```js
export function createStore({
  storage,
  clock = () => new Date().toISOString(),
  idFactory = createId
}) -> {
  init(): Promise<{ state, repairs }>,
  getState(): PersistedState,
  subscribe(listener): () => void,
  actions: {
    createNote(input): Promise<Note>,
    updateNote(id, patch): Promise<Note>,
    pinNote(id): Promise<Note>,
    unpinNote(id): Promise<Note>,
    archiveNote(id): Promise<Note>,
    unarchiveNote(id): Promise<Note>,
    trashNote(id): Promise<Note>,
    restoreNote(id): Promise<Note>,
    deleteNote(id): Promise<void>,
    emptyTrash(): Promise<number>,
    createLabel(name): Promise<Label>,
    renameLabel(id, name): Promise<Label>,
    deleteLabel(id): Promise<{ affected: number }>,
    exportData(): ExportDocument,
    resetData(): Promise<void>
  }
};
```

`createId` is imported from `js/id.mjs`. The store injects it by default; tests pass a deterministic
factory.

Behavior:

- `init` loads, deserializes, normalizes, and migrates to IndexedDB if needed. It returns the
  initial state and any repair notices.
- Every mutating action runs through a single promise queue.
- Each action computes the next state, serializes it, calls `storage.saveRaw`, and only then commits
  and notifies subscribers.
- On persistence failure, the previous state remains and the action rejects.
- `exportData` is synchronous and does not persist.
- `resetData` clears storage, replaces state with an empty document, and notifies.
- `subscribe` returns an unsubscribe function.
- `getState` returns the current immutable-by-convention state.

## UI (`js/ui/`)

```js
// render.mjs
export function createRenderer({ root, noteList, composer, editor, navigation, dialogs }) -> {
  renderLogin({ error }): void,
  renderApp({ state, view, ui }): void,
  renderView({ state, view, ui }): void,
  renderStatus(message): void,
  renderError(error): void,
  renderRecovery({ kind, repairs }): void,
  clear(): void
};

// cards.mjs
export function createNoteList({ container }) -> {
  render(notes, { view, editingId }): void,
  getCard(id): HTMLElement | null,
  focusCard(id): void,
  remove(id): void
};

// composer.mjs
export function createComposer({ container, onSave, onClose }) -> {
  open(): void,
  close(): void,
  reset(): void,
  focus(): void,
  isDirty(): boolean
};

// editor.mjs
export function createEditor({ card, note, labels, onSave, onClose, onAction }) -> {
  focus(): void,
  flush(): Promise<void>,
  close(): Promise<void>,
  isDirty(): boolean
};

// dialogs.mjs
export function createDialogs({ root }) -> {
  confirm({ title, message, confirmLabel, destructive }): Promise<boolean>,
  openLabelManager({ labels, notes, onCreate, onRename, onDelete }): void,
  close(): void
};

// navigation.mjs
export function renderNavigation({ container, view, labels }): void;
export function renderFilterBar({ container, colorFilter }): void;

// dom.mjs
export function el(tag, attrs, children): HTMLElement;
export function clear(node): void;
export function setText(node, text): void;
export function focusSoon(node): void;
export function restoreFocus(node): void;
```

Rendering rules:

- The shell is rendered once; search input and filter controls are updated in place.
- `createNoteList` caches card elements by note ID and reorders with `insertBefore`.
- An open editor is never rebuilt by `renderView`.
- All user text goes through `textContent` or `setText`.
- No `innerHTML` with user content.

## Events (`js/events.mjs`)

```js
export function bindEvents(root, controller) -> () => void;
```

`controller` implements:

```js
{
  login(username, password): Promise<void>,
  logout(): void,
  showView(name, labelId?): void,
  selectLabel(labelId): void,
  setQuery(query): void,
  clearQuery(): void,
  setColorFilter(color): void,
  openNote(noteId): void,
  closeEditor(): void,
  createNote(input): Promise<void>,
  saveNote(noteId, patch): Promise<void>,
  pinNote(noteId): Promise<void>,
  unpinNote(noteId): Promise<void>,
  archiveNote(noteId): Promise<void>,
  unarchiveNote(noteId): Promise<void>,
  trashNote(noteId): Promise<void>,
  restoreNote(noteId): Promise<void>,
  deleteNote(noteId): Promise<void>,
  emptyTrash(): Promise<void>,
  createLabel(name): Promise<void>,
  renameLabel(id, name): Promise<void>,
  deleteLabel(id): Promise<void>,
  exportData(): void,
  resetData(): Promise<void>,
  retryLoad(): Promise<void>
}
```

`bindEvents` handles `click`, `submit`, `input`, `change`, and `keydown` through delegation. It
does not contain persistence logic.

## App Composition (`js/app.mjs`)

Responsibilities:

1. Create the local adapter, IndexedDB adapter, storage facade, auth, store, renderer, dialogs,
   composer, note list, and controller.
2. Boot: remove the intro, unhide the app root, check the session, and either render login or load
   data and render the app.
3. Map typed errors to user-facing messages.
4. Manage `view` and `ui` state.
5. Bind events once.
6. Handle `unhandledrejection` and `error` with a safe, content-free message.
7. Flush the editor on `visibilitychange` when the page becomes hidden.
8. Re-check the session on `pageshow` (including back-forward cache restores). If the session is
   gone, clear note content from the DOM before showing the login view.

No other module owns application-wide state.

## Test Seams

- Domain functions accept `now` and `id` and return new values.
- `createStore` accepts a fake storage object:
  ```js
  { loadRaw: async () => ({ raw, backend: 'local' }), saveRaw: async () => ({ backend: 'local' }), clear: async () => {} }
  ```
- `createAuth` accepts a fake storage object with `getItem`, `setItem`, and `removeItem`.
- Storage adapters accept fake `localStorage` and `indexedDB` objects.
- Tests assert serialized output, not internal object identity.
- Tests never require a real browser for domain, store, auth, or export suites. Browser-only suites
  cover real storage adapters when needed.
