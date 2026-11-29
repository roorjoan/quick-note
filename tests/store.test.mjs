import { test, assertEqual, assertDeepEqual, assertRejects } from './assert.mjs';
import { e } from '../js/store.mjs';
import { s } from '../js/domain/state.mjs';

const now = '2026-11-29T10:00:00.000Z';
let counter = 0;

function fakeStorage(initial = null, { fail = false } = {}) {
  let raw = initial;
  const calls = [];
  return {
    calls,
    get raw() { return raw; },
    async loadRaw() { return { raw, backend: 'local' }; },
    async saveRaw(value) {
      calls.push(value);
      if (fail) throw new Error('quota');
      raw = value;
      return { backend: 'local' };
    },
    async clear() { raw = null; }
  };
}

function makeStore(storage) {
  counter = 0;
  return e({ storage, clock: () => now, idFactory: () => `id-${++counter}` });
}

test('init loads persisted state', async () => {
  const seeded = { schemaVersion: 1, notes: [], labels: [{ id: 'l1', name: 'Home', createdAt: now }] };
  const store = makeStore(fakeStorage(s(seeded)));
  const result = await store.init();
  assertEqual(result.state.labels[0].name, 'Home');
});

test('createNote persists before committing', async () => {
  const storage = fakeStorage();
  const store = makeStore(storage);
  await store.init();
  const note = await store.actions.createNote({ title: 'A', content: 'B' });
  assertEqual(note.id, 'id-1', 'note returned');
  assertEqual(store.getState().notes.length, 1, 'state committed');
  assertEqual(JSON.parse(storage.raw).notes.length, 1, 'storage written');
});

test('failed save leaves state unchanged', async () => {
  const storage = fakeStorage(null, { fail: true });
  const store = makeStore(storage);
  await store.init();
  await assertRejects(() => store.actions.createNote({ title: 'A', content: 'B' }), 'save');
  assertEqual(store.getState().notes.length, 0, 'state unchanged');
});

test('label operations update notes and export includes all states', async () => {
  const storage = fakeStorage();
  const store = makeStore(storage);
  await store.init();
  const label = await store.actions.createLabel('Home');
  await store.actions.createNote({ title: 'A', content: 'B', labelIds: [label.id] });
  const noteId = store.getState().notes[0].id;
  await store.actions.archiveNote(noteId);
  await store.actions.trashNote(noteId);
  const result = await store.actions.deleteLabel(label.id);
  assertEqual(result.affected, 1, 'affected count');
  assertDeepEqual(store.getState().notes[0].labelIds, [], 'label removed');
  const exported = store.actions.exportData();
  assertEqual(exported.format, 'quick-note-backup');
  assertEqual(exported.notes[0].trashed, true, 'trashed note exported');
});

test('emptyTrash and resetData work', async () => {
  const storage = fakeStorage();
  const store = makeStore(storage);
  await store.init();
  await store.actions.createNote({ title: 'A', content: 'B' });
  const id = store.getState().notes[0].id;
  await store.actions.trashNote(id);
  assertEqual(await store.actions.emptyTrash(), 1);
  assertEqual(store.getState().notes.length, 0);
  await store.actions.resetData();
  assertDeepEqual(store.getState(), { schemaVersion: 1, notes: [], labels: [] });
});
