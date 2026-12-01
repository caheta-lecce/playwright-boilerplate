// Stable identity of an accessibility issue. Imports are relative (not `@lib/...`) because the
// report scripts load this file with plain Node, which does not resolve tsconfig path aliases.
import { createHash } from 'node:crypto';
import type { A11yScanFile, A11yViolationResult } from './results.ts';

/**
 * Removes the volatile parts of a CSS target so one element keeps one identity across runs: the
 * position among siblings (`:nth-child(3)`) and auto-generated framework ids (React's `#:r1:`,
 * which axe reports as `#\:r1\:`).
 */
export function normalizeA11yTarget(target: string): string {
  return target
    .replaceAll(/:nth-child\(\d+\)/g, ':nth-child(*)')
    .replaceAll(/#\\?:r\w+\\?:/g, '#:r*:');
}

function targetText(target: string | readonly string[]): string {
  return typeof target === 'string' ? target : target.join(' ');
}

/**
 * One issue is a rule on an element. The same issue seen in many states, browsers or retries shares
 * one signature, so reports can count unique issues instead of occurrences.
 */
export function a11yIssueSignature(ruleId: string, target: string | readonly string[]): string {
  return `${ruleId}|${normalizeA11yTarget(targetText(target))}`;
}

/**
 * Signatures of a violation, index-aligned with its nodes (duplicates kept). A node-less violation
 * is one issue per rule.
 */
export function a11yNodeSignatures(violation: A11yViolationResult): string[] {
  const keys = violation.nodes.map((node) => a11yIssueSignature(violation.id, node.target));
  return keys.length ? keys : [`${violation.id}|`];
}

/**
 * Short visible ID of one unique issue. Hash-derived, so the same failure gets the same ID on every
 * run and machine and two reports can be compared by ID.
 */
export function a11yFindingId(signature: string): string {
  return `A11Y-${createHash('sha1').update(signature).digest('hex').slice(0, 8)}`;
}

/** Number of distinct issues across all scans (a rule on an element counts once). */
export function uniqueA11yFindingCount(scans: readonly A11yScanFile[]): number {
  const signatures = new Set<string>();
  for (const scan of scans) {
    for (const violation of scan.violations) {
      for (const signature of a11yNodeSignatures(violation)) signatures.add(signature);
    }
  }
  return signatures.size;
}
