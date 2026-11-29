import { test, assertEqual, assertDeepEqual, assertTrue } from './assert.mjs';
import {
  createNote, updateNote, pinNote, unpinNote, archiveNote, unarchiveNote,
  trashNote, restoreNote, removeNote, normalizeNote, o,
  sortNotes, partitionNotes
} from '../js/domain/notes.mjs';
import { y } from '../js/domain/validation.mjs';

const now = '2026-11-29T10:00:00.000Z';

function sample(id = 'n1') {
  return createNote({ title: 'Test', content: 'Body', color: 'blue', labelIds: ['l1'] }, { id, now });
}

test('createNote sets defaults and timestamps', () => {
  const note = createNote({ title: 'A', content: 'B' }, { id: 'n1', now });
  assertDeepEqual(note, {
    id: 'n1', title: 'A', content: 'B', color: 'default', pinned: false,
    archived: false, trashed: false, labelIds: [], createdAt: now, updatedAt: now
  });
});

test('y rejects empty notes and normalizes color', () => {
  const empty = y({ title: '  ', content: ' ' }, []);
  assertEqual(empty.ok, false, 'empty note');
  const ok = y({ title: ' T ', content: ' B ', color: 'unknown', labelIds: ['missing'] }, [{ id: 'l1' }]);
  assertEqual(ok.ok, true, 'valid note');
  assertEqual(ok.value.title, 'T', 'trimmed title');
  assertEqual(ok.value.color, 'default', 'normalized color');
  assertDeepEqual(ok.value.labelIds, [], 'orphan labels dropped');
});

test('pin, archive, trash and restore enforce invariants', () => {
  const note = sample();
  assertEqual(pinNote(note, now).pinned, true, 'pin');
  assertEqual(archiveNote(pinNote(note, now), now).pinned, false, 'archive clears pin');
  assertEqual(archiveNote(note, now).archived, true, 'archive');
  assertEqual(unarchiveNote(archiveNote(note, now), now).archived, false, 'unarchive');
  assertEqual(trashNote(note, now).trashed, true, 'trash');
  assertEqual(pinNote(trashNote(note, now), now).trashed, true, 'cannot repin trashed');
  assertEqual(restoreNote(trashNote(archiveNote(note, now), now), now).archived, true, 'restore to archive');
  assertEqual(unpinNote(note, now).pinned, false, 'unpin');
});

test('updateNote changes fields and modified time', () => {
  const note = sample();
  const updated = updateNote(note, { title: 'New', color: 'red', labelIds: ['l2'] }, '2026-11-29T11:00:00.000Z');
  assertEqual(updated.title, 'New', 'title');
  assertEqual(updated.color, 'red', 'color');
  assertEqual(updated.updatedAt, '2026-11-29T11:00:00.000Z', 'timestamp');
  assertEqual(note.title, 'Test', 'original unchanged');
});

test('removeNote removes by id', () => {
  assertDeepEqual(removeNote([sample('n1'), sample('n2')], 'n1').map((n) => n.id), ['n2']);
});

test('normalizeNote repairs invalid state', () => {
  const bad = {
    id: 'n1', title: '', content: '', color: 'nope', pinned: true, archived: true,
    trashed: false, labelIds: ['l1', 'l1', 'missing'], createdAt: 'bad', updatedAt: 'bad'
  };
  const fixed = normalizeNote(bad, { labels: [{ id: 'l1' }], now });
  assertEqual(fixed.color, 'default', 'color repaired');
  assertEqual(fixed.pinned, true, 'pinned kept');
  assertEqual(fixed.archived, false, 'pinned cannot be archived');
  assertDeepEqual(fixed.labelIds, ['l1'], 'labels deduped and orphan dropped');
  assertEqual(fixed.createdAt, now, 'timestamp repaired');
});

test('display name falls back to content or Untitled note', () => {
  assertEqual(o({ title: '', content: 'Hello world' }), 'Hello world');
  assertEqual(o({ title: '', content: '' }), 'Untitled note');
  assertTrue(o({ title: '', content: 'x'.repeat(100) }).endsWith('…'), 'long content truncated');
});


test('sortNotes orders by modified time then id and partitionNotes splits pinned', () => {
  const older = { ...sample('a'), updatedAt: '2026-11-29T09:00:00.000Z' };
  const newer = { ...sample('b'), updatedAt: '2026-11-29T11:00:00.000Z', pinned: true };
  assertDeepEqual(sortNotes([older, newer]).map((n) => n.id), ['b', 'a'], 'newest first');
  assertDeepEqual(sortNotes([{ ...older, id: 'z' }, { ...older, id: 'a' }]).map((n) => n.id), ['a', 'z'], 'id tie-break');
  const parts = partitionNotes([older, newer]);
  assertDeepEqual(parts.pinned.map((n) => n.id), ['b']);
  assertDeepEqual(parts.others.map((n) => n.id), ['a']);
});
