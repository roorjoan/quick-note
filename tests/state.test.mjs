import { test, assertEqual, assertDeepEqual, assertThrows } from './assert.mjs';
import {
  q, s, t, u,
  v, w, x
} from '../js/domain/state.mjs';

const now = '2026-11-29T10:00:00.000Z';
const note = {
  id: 'n1', title: 'Test', content: 'Body', color: 'default', pinned: false,
  archived: false, trashed: false, labelIds: ['l1'], createdAt: now, updatedAt: now
};
const label = { id: 'l1', name: 'Home', createdAt: now };

test('q and s round-trip', () => {
  const empty = q();
  assertDeepEqual(empty, { schemaVersion: 1, notes: [], labels: [] });
  assertDeepEqual(JSON.parse(s(empty)), empty);
});

test('t handles null and corrupt data', () => {
  assertDeepEqual(t(null).state, q());
  assertThrows(() => t('{not json'));
  assertThrows(() => t(JSON.stringify({ schemaVersion: 99, notes: [], labels: [] })));
});

test('v adds version and arrays', () => {
  const migrated = v({ notes: [] });
  assertEqual(migrated.schemaVersion, 1);
  assertDeepEqual(migrated.labels, []);
});

test('u repairs duplicates and orphans', () => {
  const raw = {
    schemaVersion: 1,
    notes: [
      { ...note, id: 'n1', labelIds: ['l1', 'missing'] },
      { ...note, id: 'n1', labelIds: ['l2'] }
    ],
    labels: [label, { ...label, id: 'l2', name: ' home ' }]
  };
  const { state, repairs } = u(raw, now);
  assertEqual(state.notes.length, 2, 'notes retained');
  assertEqual(new Set(state.notes.map((n) => n.id)).size, 2, 'note ids unique');
  assertEqual(state.labels.length, 1, 'duplicate label merged');
  assertDeepEqual(state.notes[0].labelIds, ['l1'], 'orphan dropped');
  assertEqual(repairs.length > 0, true, 'repairs reported');
});

test('w checks note count and byte size', () => {
  const small = { schemaVersion: 1, notes: [], labels: [] };
  assertEqual(w(small), false);
  const many = { schemaVersion: 1, notes: Array(500).fill(note), labels: [] };
  assertEqual(w(many), true);
  assertEqual(x('abc'), 3);
});

test('invalid state combination is normalized', () => {
  const { state } = u({
    schemaVersion: 1,
    notes: [{ ...note, pinned: true, archived: true, trashed: true }],
    labels: []
  }, now);
  assertEqual(state.notes[0].trashed, true);
  assertEqual(state.notes[0].pinned, false);
  assertEqual(state.notes[0].archived, true);
});
