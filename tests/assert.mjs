const suites = [];

export function test(name, fn) {
  suites.push({ name, fn });
}

export function getTests() {
  return suites;
}

function fail(message) {
  throw new Error(message);
}

export function assertEqual(actual, expected, label = 'value') {
  if (actual !== expected) fail(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}

export function assertDeepEqual(actual, expected, label = 'value') {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) fail(`${label}: expected ${b}, got ${a}`);
}

export function assertTrue(value, label = 'condition') {
  if (!value) fail(`${label}: expected truthy, got ${JSON.stringify(value)}`);
}

export function assertThrows(fn, label = 'function') {
  let threw = false;
  try {
    fn();
  } catch {
    threw = true;
  }
  if (!threw) fail(`${label}: expected an error`);
}

export async function assertRejects(fn, label = 'promise') {
  let threw = false;
  try {
    await fn();
  } catch {
    threw = true;
  }
  if (!threw) fail(`${label}: expected a rejection`);
}

export async function runTests() {
  let passed = 0;
  const failures = [];
  for (const suite of suites) {
    try {
      await suite.fn();
      passed += 1;
    } catch (error) {
      failures.push({ name: suite.name, message: error && error.message ? error.message : String(error) });
    }
  }
  return { passed, failures, total: suites.length };
}
