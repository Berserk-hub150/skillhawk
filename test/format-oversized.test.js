import test from 'node:test';
import assert from 'node:assert/strict';
import { formatHuman } from '../src/format.js';

function makeReport(skippedFiles) {
  return {
    target: 'sample-skill',
    filesScanned: 2,
    skippedFiles,
    findings: [],
    score: 100,
    grade: 'A',
    risk: 'clean',
    counts: { critical: 0, high: 0, medium: 0, low: 0 },
  };
}

test('formatHuman reports one skipped oversized file', () => {
  const output = formatHuman(makeReport(1), { color: false });
  assert.match(output, /^Scanned: 2 files \(1 oversized skipped\)$/m);
});

test('formatHuman omits oversized skipped note when skippedFiles is 0', () => {
  const output = formatHuman(makeReport(0), { color: false });
  assert.match(output, /^Scanned: 2 files$/m);
  assert.doesNotMatch(output, /oversized skipped/);
});
