import { runTests } from './assert.mjs';

await import('./notes.test.mjs');
await import('./validation.test.mjs');
await import('./labels.test.mjs');
await import('./search.test.mjs');
await import('./state.test.mjs');
await import('./store.test.mjs');
await import('./auth.test.mjs');
await import('./export.test.mjs');
await import('./storage.test.mjs');

const output = document.getElementById('results');
const result = await runTests();
const lines = result.failures.map((failure) => `FAIL ${failure.name}: ${failure.message}`);
lines.push(`${result.passed} passed, ${result.failures.length} failed, ${result.total} total`);
output.textContent = lines.join('\n');
output.className = result.failures.length ? 'failed' : 'passed';
