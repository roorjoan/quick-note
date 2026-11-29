import { test, assertEqual, assertThrows, assertTrue } from './assert.mjs';
import { d, aa } from '../js/auth.mjs';

function fakeStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key)
  };
}

test('aa accepts only the seeded exact values', () => {
  assertEqual(aa('admin', 'Admin.123'), true);
  assertEqual(aa('admin', 'admin.123'), false);
  assertEqual(aa('Admin', 'Admin.123'), false);
  assertEqual(aa('', ''), false);
});

test('login writes session and logout removes it', () => {
  const storage = fakeStorage();
  const auth = d({ storage, clock: () => '2026-11-29T10:00:00.000Z' });
  assertEqual(auth.isAuthenticated(), false);
  auth.login('admin', 'Admin.123');
  assertEqual(auth.isAuthenticated(), true);
  const raw = JSON.parse(storage.getItem('quicknote.session.v1'));
  assertEqual(raw.authenticated, true);
  assertEqual(raw.establishedAt, '2026-11-29T10:00:00.000Z');
  auth.logout();
  assertEqual(auth.isAuthenticated(), false);
});

test('invalid and malformed sessions are rejected', () => {
  const storage = fakeStorage();
  const auth = d({ storage });
  assertThrows(() => auth.login('admin', 'wrong'), 'invalid credentials');
  storage.setItem('quicknote.session.v1', '{bad json');
  assertEqual(auth.isAuthenticated(), false);
  storage.setItem('quicknote.session.v1', JSON.stringify({ authenticated: false }));
  assertEqual(auth.isAuthenticated(), false);
  assertTrue(true, 'session handling completed');
});
