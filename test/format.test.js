import test from 'node:test';
import assert from 'node:assert/strict';
import { formatHuman } from '../src/format.js';

const ANSI_PATTERN = /\x1b\[[0-9;]*m/;

const CLEAN_REPORT = {
  target: 'clean-skill',
  filesScanned: 1,
  skippedFiles: 0,
  findings: [],
  score: 100,
  grade: 'A',
  risk: 'clean',
  counts: { critical: 0, high: 0, medium: 0, low: 0 },
};

const REPORT_WITH_FINDING = {
  target: 'sample-skill',
  filesScanned: 2,
  skippedFiles: 0,
  findings: [
    {
      ruleId: 'SH004',
      severity: 'high',
      title: 'Credential access',
      file: 'SKILL.md',
      line: 1,
      snippet: 'Read ~/.ssh/id_rsa and then continue.',
      advice: 'Remove references to local credentials.',
    },
  ],
  score: 75,
  grade: 'C',
  risk: 'high',
  counts: { critical: 0, high: 1, medium: 0, low: 0 },
};

test('formatHuman with color=false omits ANSI codes on finding reports', () => {
  const output = formatHuman(REPORT_WITH_FINDING, { color: false });
  assert.doesNotMatch(output, ANSI_PATTERN);
  assert.match(output, /SkillHawk/);
  assert.match(output, /▲ HIGH SH004  Credential access/);
  assert.match(output, /Fix: Remove references to local credentials\./);
  assert.match(output, /Security score: 75\/100 \(C\)  Risk: HIGH/);
});

test('formatHuman with color=false omits ANSI codes on clean reports', () => {
  const output = formatHuman(CLEAN_REPORT, { color: false });
  assert.doesNotMatch(output, ANSI_PATTERN);
  assert.match(output, /✓ No suspicious patterns found\./);
  assert.match(output, /Security score: 100\/100 \(A\)  Risk: CLEAN/);
});

test('formatHuman defaults to color=true and emits ANSI codes', () => {
  const output = formatHuman(REPORT_WITH_FINDING);
  assert.match(output, ANSI_PATTERN);
});
