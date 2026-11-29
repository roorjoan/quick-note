import { test, assertEqual, assertDeepEqual } from './assert.mjs';
import { createLabel, renameLabel, deleteLabel, assignLabels, labelsForNote, sortLabels } from '../js/domain/labels.mjs';
import { z } from '../js/domain/validation.mjs';

const now = '2026-11-29T10:00:00.000Z';

test('createLabel and renameLabel preserve fields', () => {
  const label = createLabel('Work', { id: 'l1', now });
  assertDeepEqual(label, { id: 'l1', name: 'Work', createdAt: now });
  assertDeepEqual(renameLabel(label, 'Office'), { id: 'l1', name: 'Office', createdAt: now });
});

test('z rejects empty, long and duplicate names', () => {
  assertEqual(z('  ', []).ok, false, 'empty');
  assertEqual(z('x'.repeat(51), []).ok, false, 'long');
  assertEqual(z('Work', [{ id: 'l1', name: 'work' }]).ok, false, 'case-insensitive duplicate');
  assertEqual(z('Work', [{ id: 'l1', name: 'work' }], { excludeId: 'l1' }).ok, true, 'self rename');
  assertEqual(z(' Home ', [], {}).value, 'Home', 'trimmed value');
});

test('deleteLabel removes assignments but keeps notes', () => {
  const labels = [{ id: 'l1', name: 'A' }, { id: 'l2', name: 'B' }];
  const notes = [
    { id: 'n1', labelIds: ['l1', 'l2'] },
    { id: 'n2', labelIds: ['l2'] }
  ];
  const result = deleteLabel(labels, notes, 'l1');
  assertDeepEqual(result.labels.map((l) => l.id), ['l2']);
  assertEqual(result.affected, 1);
  assertDeepEqual(result.notes[0].labelIds, ['l2']);
  assertEqual(result.notes.length, 2, 'notes retained');
});

test('sortLabels sorts alphabetically', () => {
  const sorted = sortLabels([{ name: 'Zulu' }, { name: 'Alpha' }, { name: 'Mike' }]);
  assertDeepEqual(sorted.map((l) => l.name), ['Alpha', 'Mike', 'Zulu']);
});

test('assignLabels deduplicates and labelsForNote resolves names', () => {
  const note = assignLabels({ id: 'n1', labelIds: ['a'] }, ['a', 'a', 'b']);
  assertDeepEqual(note.labelIds, ['a', 'b']);
  const found = labelsForNote(note, [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }, { id: 'c', name: 'C' }]);
  assertDeepEqual(found.map((l) => l.name), ['A', 'B']);
});
