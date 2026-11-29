import { test, assertEqual, assertDeepEqual } from './assert.mjs';
import {
  normalizeQuery, matchesQuery, filterByScope, filterByColor, filterByLabel,
  applyFilters, n, sortForView
} from '../js/domain/search.mjs';

const notes = [
  { id: 'n1', title: 'Milk', content: 'Buy bread', color: 'red', pinned: true, updatedAt: '2026-11-29T10:00:00.000Z', labelIds: ['l1'], archived: false, trashed: false },
  { id: 'n2', title: 'Work', content: 'Meeting notes', color: 'blue', pinned: false, updatedAt: '2026-11-29T11:00:00.000Z', labelIds: ['l2'], archived: false, trashed: false },
  { id: 'n3', title: 'Old', content: 'Archived milk', color: 'red', pinned: false, updatedAt: '2026-11-29T09:00:00.000Z', labelIds: ['l1'], archived: true, trashed: false },
  { id: 'n4', title: 'Gone', content: 'Milk receipt', color: 'red', pinned: false, updatedAt: '2026-11-29T08:00:00.000Z', labelIds: [], archived: false, trashed: true }
];

test('normalizeQuery trims and lowercases', () => {
  assertEqual(normalizeQuery('  MILK '), 'milk');
  assertEqual(normalizeQuery('   '), '');
});

test('matchesQuery searches title and content case-insensitively', () => {
  assertEqual(matchesQuery(notes[0], 'milk'), true, 'title');
  assertEqual(matchesQuery(notes[0], 'BREAD'), true, 'content');
  assertEqual(matchesQuery(notes[0], 'zzz'), false, 'no match');
  assertEqual(matchesQuery(notes[0], '  '), true, 'empty query');
});

test('scope filters exclude archived and trashed notes', () => {
  assertDeepEqual(filterByScope(notes, { name: 'main' }).map((n) => n.id), ['n1', 'n2']);
  assertDeepEqual(filterByScope(notes, { name: 'archive' }).map((n) => n.id), ['n3']);
  assertDeepEqual(filterByScope(notes, { name: 'trash' }).map((n) => n.id), ['n4']);
  assertDeepEqual(filterByScope(notes, { name: 'label', labelId: 'l1' }).map((n) => n.id), ['n1']);
});

test('color, label and query filters compose', () => {
  assertDeepEqual(filterByColor(notes, 'red').map((n) => n.id), ['n1', 'n3', 'n4']);
  assertDeepEqual(filterByLabel(notes, 'l1').map((n) => n.id), ['n1', 'n3']);
  const filtered = applyFilters(filterByScope(notes, { name: 'main' }), { query: 'milk', colorFilter: 'red' });
  assertDeepEqual(filtered.map((n) => n.id), ['n1']);
});

test('n orders pinned first in main and by time elsewhere', () => {
  const main = n(notes, { name: 'main', query: '', colorFilter: null });
  assertDeepEqual(main.map((n) => n.id), ['n1', 'n2'], 'pinned first');
  const archive = n(notes, { name: 'archive', query: '', colorFilter: null });
  assertDeepEqual(archive.map((n) => n.id), ['n3']);
  const sorted = sortForView(notes, { name: 'main' });
  assertEqual(sorted[0].pinned, true);
});
