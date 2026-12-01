// Unit tests for the stable per-issue identity used by the a11y reports. Run with `npm run test:unit`.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  a11yFindingId,
  a11yIssueSignature,
  a11yNodeSignatures,
  normalizeA11yTarget,
  uniqueA11yFindingCount,
} from '../../lib/a11y/finding-identity.ts';
import type { A11yScanFile, A11yViolationResult } from '../../lib/a11y/results.ts';

function rule(id: string, targets: string[][]): A11yViolationResult {
  return {
    id,
    impact: 'serious',
    help: `Help for ${id}`,
    helpUrl: `https://example.test/rules/${id}`,
    tags: ['wcag2a'],
    nodes: targets.map((target) => ({ target, html: '<i></i>', failureSummary: '' })),
  };
}

function scan(label: string, violations: A11yViolationResult[]): A11yScanFile {
  return {
    schema: 1,
    runId: 'r',
    project: 'chromium',
    spec: 'example.spec.ts',
    label,
    url: 'http://127.0.0.1:4173/',
    timestamp: '2026-01-01T00:00:00.000Z',
    violations,
  };
}

void describe('a11yFindingId', () => {
  void it('is deterministic and shaped A11Y-<8 hex>', () => {
    const id = a11yFindingId('label|.chip');
    assert.match(id, /^A11Y-[0-9a-f]{8}$/);
    assert.equal(a11yFindingId('label|.chip'), id);
  });

  void it('differs per rule and target', () => {
    const base = a11yFindingId(a11yIssueSignature('label', '.chip'));
    assert.notEqual(a11yFindingId(a11yIssueSignature('button-name', '.chip')), base);
    assert.notEqual(a11yFindingId(a11yIssueSignature('label', '.other')), base);
  });
});

void describe('normalizeA11yTarget', () => {
  void it('ignores sibling position and generated React ids', () => {
    assert.equal(
      normalizeA11yTarget('li:nth-child(3) > a'),
      normalizeA11yTarget('li:nth-child(9) > a')
    );
    assert.equal(
      normalizeA11yTarget('#\\:r1\\: > input'),
      normalizeA11yTarget('#\\:r2a\\: > input')
    );
    assert.notEqual(normalizeA11yTarget('#name'), normalizeA11yTarget('#email'));
  });

  void it('treats a target array and its joined string as one element', () => {
    assert.equal(
      a11yIssueSignature('label', ['iframe', '#a']),
      a11yIssueSignature('label', 'iframe #a')
    );
  });
});

void describe('a11yNodeSignatures', () => {
  void it('returns one signature per node, aligned with the nodes', () => {
    const signatures = a11yNodeSignatures(rule('label', [['.a'], ['.b']]));
    assert.equal(signatures.length, 2);
    assert.equal(new Set(signatures).size, 2);
  });

  void it('treats a node-less violation as one issue per rule', () => {
    assert.deepEqual(a11yNodeSignatures(rule('label', [])), ['label|']);
  });
});

void describe('uniqueA11yFindingCount', () => {
  void it('counts the same rule on the same element once across states', () => {
    const scans = [
      scan('home', [rule('label', [['.a'], ['.b']])]),
      scan('home-open', [rule('label', [['.a']]), rule('button-name', [['.a']])]),
    ];
    // label@.a, label@.b, button-name@.a
    assert.equal(uniqueA11yFindingCount(scans), 3);
  });

  void it('is zero for clean scans', () => {
    assert.equal(uniqueA11yFindingCount([scan('home', [])]), 0);
  });
});
