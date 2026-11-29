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

const result = await runTests();
result.failures.forEach((failure) => console.error(`FAIL ${failure.name}: ${failure.message}`));
console.log(`${result.passed} passed, ${result.failures.length} failed, ${result.total} total`);
if (result.failures.length) process.exitCode = 1;
