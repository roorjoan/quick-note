import { test, assertEqual } from './assert.mjs';
import { trimText, isValidColor, normalizeColor } from '../js/domain/validation.mjs';

test('trimText trims strings and coerces other values', () => {
  assertEqual(trimText('  Hello  '), 'Hello', 'trimmed');
  assertEqual(trimText('   '), '', 'whitespace only');
  assertEqual(trimText(null), '', 'null');
  assertEqual(trimText(42), '', 'number');
});

test('isValidColor accepts only palette identifiers', () => {
  assertEqual(isValidColor('default'), true, 'default');
  assertEqual(isValidColor('teal'), true, 'teal');
  assertEqual(isValidColor('custom'), false, 'unknown');
  assertEqual(isValidColor(''), false, 'empty');
  assertEqual(isValidColor(5), false, 'non-string');
});

test('normalizeColor falls back to default', () => {
  assertEqual(normalizeColor('red'), 'red', 'valid color');
  assertEqual(normalizeColor('nope'), 'default', 'unknown color');
  assertEqual(normalizeColor(undefined), 'default', 'missing color');
});
