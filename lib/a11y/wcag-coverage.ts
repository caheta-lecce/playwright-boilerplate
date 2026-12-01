import axe from 'axe-core';
import { AXE_DEFAULT_TAGS, AXE_DISABLED_RULES } from './axe-config.ts';
import { WCAG21_AA_CRITERIA, wcagTagToCriterion, type WcagCriterion } from './wcag.ts';

// Coverage = which of the 50 WCAG 2.1 A/AA success criteria the axe scans look at, so a report can
// say which ones still need a human audit before anyone claims conformance. "Covered" means a
// check for the criterion runs, not that the page conforms to it.

/**
 * Tags axe excludes by default (its `tagExclude`) unless the run asks for them explicitly. With
 * `runOnly: { type: 'tag' }` a rule carrying one of these does NOT run, so its criterion must not
 * be claimed as covered. A rule with `enabled: false` but no such tag still runs under `runOnly`
 * tags, so those do count.
 */
const AXE_EXCLUDED_BY_DEFAULT = ['experimental', 'deprecated'] as const;

/**
 * Success criteria the axe rules that actually run map to. Derived from the installed axe-core's
 * rule metadata (rules carrying any of `tags`, minus the disabled ones), so it follows axe upgrades
 * instead of a hand-kept list. Criteria outside the A/AA target (AAA, WCAG 2.2) are dropped.
 */
export function scanCoveredCriteria(
  tags: readonly string[] = AXE_DEFAULT_TAGS,
  disabledRules: readonly string[] = AXE_DISABLED_RULES
): Set<string> {
  const target = new Set(WCAG21_AA_CRITERIA.map((c) => c.sc));
  const covered = new Set<string>();
  for (const rule of axe.getRules([...tags])) {
    if (disabledRules.includes(rule.ruleId)) continue;
    if (
      AXE_EXCLUDED_BY_DEFAULT.some(
        (excluded) => rule.tags.includes(excluded) && !tags.includes(excluded)
      )
    )
      continue;
    for (const tag of rule.tags) {
      const criterion = wcagTagToCriterion(tag);
      if (criterion && target.has(criterion)) covered.add(criterion);
    }
  }
  return covered;
}

export interface WcagCoverageRow extends WcagCriterion {
  /** An axe rule that runs in the scans checks this criterion. */
  scan: boolean;
}

export interface WcagCoverage {
  total: number;
  rows: WcagCoverageRow[];
  /** Criteria with at least one automated axe check. */
  automated: number;
  /** Criteria no automated check looks at: they need a human audit. */
  manual: number;
}

export function computeWcagCoverage(
  scanCovered: ReadonlySet<string> = scanCoveredCriteria()
): WcagCoverage {
  const rows = WCAG21_AA_CRITERIA.map((criterion) => ({
    ...criterion,
    scan: scanCovered.has(criterion.sc),
  }));
  const automated = rows.filter((row) => row.scan).length;
  return { total: rows.length, rows, automated, manual: rows.length - automated };
}
