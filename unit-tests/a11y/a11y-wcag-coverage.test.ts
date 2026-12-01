// Unit tests for the WCAG mapping and the axe coverage numbers. Run with `npm run test:unit`.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { computeWcagCoverage, scanCoveredCriteria } from '../../lib/a11y/wcag-coverage.ts';
import {
  WCAG21_AA_CRITERIA,
  wcagCriteriaOfTags,
  wcagLabel,
  wcagTagToCriterion,
  wcagUnderstandingUrl,
} from '../../lib/a11y/wcag.ts';

void describe('WCAG21_AA_CRITERIA', () => {
  void it('lists the 30 Level A and 20 Level AA criteria once each', () => {
    assert.equal(WCAG21_AA_CRITERIA.length, 50);
    assert.equal(WCAG21_AA_CRITERIA.filter((c) => c.level === 'A').length, 30);
    assert.equal(new Set(WCAG21_AA_CRITERIA.map((c) => c.sc)).size, 50);
  });
});

void describe('wcagTagToCriterion', () => {
  void it('maps criterion tags and ignores level tags', () => {
    assert.equal(wcagTagToCriterion('wcag143'), '1.4.3');
    assert.equal(wcagTagToCriterion('wcag1410'), '1.4.10');
    assert.equal(wcagTagToCriterion('wcag412'), '4.1.2');
    assert.equal(wcagTagToCriterion('wcag21aa'), undefined);
    assert.equal(wcagTagToCriterion('best-practice'), undefined);
  });

  void it('collects the criteria of a rule, sorted numerically', () => {
    assert.deepEqual(wcagCriteriaOfTags(['wcag2aa', 'wcag1410', 'wcag143', 'cat.color']), [
      '1.4.3',
      '1.4.10',
    ]);
  });
});

void describe('wcagLabel / wcagUnderstandingUrl', () => {
  void it('labels known criteria with their name and keeps unknown ones bare', () => {
    assert.equal(wcagLabel('1.4.3'), '1.4.3 Contrast (Minimum)');
    assert.equal(wcagLabel('9.9.9'), '9.9.9');
  });

  void it('links to the W3C Understanding page, with WCAG22 for 2.5.8', () => {
    assert.equal(
      wcagUnderstandingUrl('4.1.2'),
      'https://www.w3.org/WAI/WCAG21/Understanding/name-role-value.html'
    );
    assert.match(wcagUnderstandingUrl('2.5.8'), /\/WCAG22\/Understanding\//);
    assert.match(wcagUnderstandingUrl('9.9.9'), /quickref/);
  });
});

void describe('scanCoveredCriteria', () => {
  void it('covers well-known axe criteria with the default tags', () => {
    const covered = scanCoveredCriteria();
    for (const sc of ['1.1.1', '1.4.3', '3.1.1', '4.1.2']) assert.ok(covered.has(sc), sc);
  });

  void it('drops criteria only a disabled rule checks', () => {
    assert.ok(scanCoveredCriteria().has('1.4.3'));
    assert.ok(!scanCoveredCriteria(undefined, ['color-contrast']).has('1.4.3'));
  });

  void it('stays inside the A/AA target and honours the tags asked for', () => {
    const target = new Set(WCAG21_AA_CRITERIA.map((c) => c.sc));
    for (const sc of scanCoveredCriteria()) assert.ok(target.has(sc), sc);
    assert.ok(scanCoveredCriteria(['wcag2a']).size < scanCoveredCriteria().size);
  });
});

void describe('computeWcagCoverage', () => {
  void it('splits the 50 criteria into automated and manual', () => {
    const coverage = computeWcagCoverage(new Set(['1.1.1', '4.1.2', '9.9.9']));
    assert.equal(coverage.total, 50);
    assert.equal(coverage.automated, 2);
    assert.equal(coverage.manual, 48);
    assert.equal(coverage.rows.find((r) => r.sc === '1.1.1')?.scan, true);
  });

  void it('is computed from the installed axe-core by default', () => {
    const coverage = computeWcagCoverage();
    assert.equal(coverage.automated + coverage.manual, 50);
    assert.ok(coverage.automated > 10);
  });
});
