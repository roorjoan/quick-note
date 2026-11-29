import { test, assertEqual, assertDeepEqual } from './assert.mjs';
import { ac, p } from '../js/domain/export.mjs';

const now = '2026-11-29T10:00:00.000Z';
const state = {
  schemaVersion: 1,
  notes: [{
    id: 'n1', title: 'A', content: 'B', color: 'default', pinned: false,
    archived: true, trashed: true, labelIds: ['l1'], createdAt: now, updatedAt: now
  }],
  labels: [{ id: 'l1', name: 'Home', createdAt: now }]
};

test('ac includes format, version and all records', () => {
  const doc = ac(state, now);
  assertEqual(doc.format, 'quick-note-backup');
  assertEqual(doc.schemaVersion, 1);
  assertEqual(doc.exportedAt, now);
  assertEqual(doc.notes.length, 1);
  assertEqual(doc.notes[0].trashed, true, 'trashed included');
  assertEqual(doc.labels.length, 1);
});

test('p uses the export date', () => {
  assertEqual(p(now), 'quick-note-backup-2026-11-29.json');
});

test('empty state exports empty arrays', () => {
  const doc = ac({ schemaVersion: 1, notes: [], labels: [] }, now);
  assertDeepEqual(doc.notes, []);
  assertDeepEqual(doc.labels, []);
});
