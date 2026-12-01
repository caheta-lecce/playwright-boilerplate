/**
 * The axe tags every scan runs with: WCAG 2.0/2.1 Level A and AA. One constant, shared by the
 * fixture and the coverage report, so the coverage numbers always describe what is really scanned.
 */
export const AXE_DEFAULT_TAGS: readonly string[] = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/** Rule ids switched off in the scans. Empty by default; list a rule here only with a reason. */
export const AXE_DISABLED_RULES: readonly string[] = [];
