// CI: how many checks passed in this run, for the footer line. Every check is
// counted: each Playwright test (axe and the unit tests included), each
// Lighthouse assertion, and `npm run check`. It only runs after all of them
// passed, and refuses to print a count if the test report shows a failure.
import { readFile } from "node:fs/promises";

const report = JSON.parse(await readFile("test-results/results.json", "utf8"));
const { expected = 0, flaky = 0, unexpected = 0, skipped = 0 } = report.stats ?? {};
if (unexpected > 0 || expected + flaky === 0) {
  console.error(`count-checks: ${unexpected} failed, ${expected + flaky} passed; no count`);
  process.exit(1);
}
const lighthouse = Object.keys(JSON.parse(await readFile("lighthouserc.json", "utf8")).ci.assert.assertions).length;
const passed = expected + flaky + lighthouse + 1;
console.error(`count-checks: ${expected + flaky} tests (${skipped} skipped) + ${lighthouse} Lighthouse budgets + npm run check = ${passed}`);
console.log(`passed=${passed}`);
