import { test, assertEqual, assertDeepEqual, assertRejects } from './assert.mjs';
import { c as createStorage } from '../js/storage/index.mjs';
import { QuotaError } from '../js/errors.mjs';

function fakeMarker() {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) };
}
function fakeLocal(initial = null, { fail = false } = {}) {
  let value = initial;
  return {
    read: () => value,
    write: (v) => { if (fail) throw new QuotaError(); value = v; },
    set(v) { value = v; },
    remove: () => { value = null; },
    get value() { return value; }
  };
}
function fakeIdb(initial = null, { mismatch = false } = {}) {
  let value = initial;
  return {
    read: async () => (mismatch ? 'corrupt' : value),
    write: async (k, v) => { value = v; },
    remove: async () => { value = null; },
    get value() { return value; }
  };
}

test('loadRaw reads local data by default', async () => {
  const local = fakeLocal('{"schemaVersion":1}');
  const storage = createStorage({ local, idb: fakeIdb(), markerStore: fakeMarker() });
  assertDeepEqual(await storage.loadRaw(), { raw: '{"schemaVersion":1}', backend: 'local' });
  assertEqual(storage.getBackend(), 'local');
});

test('saveRaw escalates to IndexedDB and verifies before removing local', async () => {
  const local = fakeLocal('small');
  const idb = fakeIdb();
  const marker = fakeMarker();
  const storage = createStorage({ local, idb, markerStore: marker });
  const result = await storage.saveRaw('big', { noteCount: 500 });
  assertEqual(result.backend, 'idb', 'backend escalated');
  assertEqual(idb.value, 'big', 'value written');
  assertEqual(local.value, null, 'local copy removed');
  assertEqual(marker.getItem('quicknote.backend.v1'), 'idb', 'marker set');
  assertEqual(storage.getBackend(), 'idb', 'no downgrade');
});

test('migration failure keeps local copy and marker', async () => {
  const local = fakeLocal('keep');
  const idb = fakeIdb(null, { mismatch: true });
  const marker = fakeMarker();
  const storage = createStorage({ local, idb, markerStore: marker });
  await assertRejects(() => storage.saveRaw('big', { noteCount: 500 }), 'migration');
  assertEqual(local.value, 'keep', 'local retained');
  assertEqual(marker.getItem('quicknote.backend.v1'), null, 'marker unchanged');
});

test('quota errors propagate from the local adapter', async () => {
  const local = fakeLocal(null, { fail: true });
  const storage = createStorage({ local, idb: fakeIdb(), markerStore: fakeMarker() });
  await assertRejects(() => storage.saveRaw('x', { noteCount: 1 }), 'quota');
});
