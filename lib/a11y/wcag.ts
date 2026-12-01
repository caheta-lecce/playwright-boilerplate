// WCAG reference data for the a11y reports: the success-criterion list and the axe tag mapping.
// Kept free of axe-core imports so report code can use it without loading the engine.

export interface WcagCriterion {
  sc: string;
  name: string;
  level: 'A' | 'AA';
}

const sc = (id: string, name: string, level: 'A' | 'AA'): WcagCriterion => ({
  sc: id,
  name,
  level,
});

/**
 * Every WCAG 2.1 Level A (30) and Level AA (20) success criterion, names as in the W3C spec. This
 * is the conformance target of the scans (axe tags wcag2a/wcag2aa/wcag21a/wcag21aa) and the
 * denominator of the coverage numbers. 4.1.1 Parsing is obsolete in WCAG 2.2 but is still part of
 * 2.1, so it stays.
 */
export const WCAG21_AA_CRITERIA: readonly WcagCriterion[] = [
  sc('1.1.1', 'Non-text Content', 'A'),
  sc('1.2.1', 'Audio-only and Video-only (Prerecorded)', 'A'),
  sc('1.2.2', 'Captions (Prerecorded)', 'A'),
  sc('1.2.3', 'Audio Description or Media Alternative (Prerecorded)', 'A'),
  sc('1.2.4', 'Captions (Live)', 'AA'),
  sc('1.2.5', 'Audio Description (Prerecorded)', 'AA'),
  sc('1.3.1', 'Info and Relationships', 'A'),
  sc('1.3.2', 'Meaningful Sequence', 'A'),
  sc('1.3.3', 'Sensory Characteristics', 'A'),
  sc('1.3.4', 'Orientation', 'AA'),
  sc('1.3.5', 'Identify Input Purpose', 'AA'),
  sc('1.4.1', 'Use of Color', 'A'),
  sc('1.4.2', 'Audio Control', 'A'),
  sc('1.4.3', 'Contrast (Minimum)', 'AA'),
  sc('1.4.4', 'Resize Text', 'AA'),
  sc('1.4.5', 'Images of Text', 'AA'),
  sc('1.4.10', 'Reflow', 'AA'),
  sc('1.4.11', 'Non-text Contrast', 'AA'),
  sc('1.4.12', 'Text Spacing', 'AA'),
  sc('1.4.13', 'Content on Hover or Focus', 'AA'),
  sc('2.1.1', 'Keyboard', 'A'),
  sc('2.1.2', 'No Keyboard Trap', 'A'),
  sc('2.1.4', 'Character Key Shortcuts', 'A'),
  sc('2.2.1', 'Timing Adjustable', 'A'),
  sc('2.2.2', 'Pause, Stop, Hide', 'A'),
  sc('2.3.1', 'Three Flashes or Below Threshold', 'A'),
  sc('2.4.1', 'Bypass Blocks', 'A'),
  sc('2.4.2', 'Page Titled', 'A'),
  sc('2.4.3', 'Focus Order', 'A'),
  sc('2.4.4', 'Link Purpose (In Context)', 'A'),
  sc('2.4.5', 'Multiple Ways', 'AA'),
  sc('2.4.6', 'Headings and Labels', 'AA'),
  sc('2.4.7', 'Focus Visible', 'AA'),
  sc('2.5.1', 'Pointer Gestures', 'A'),
  sc('2.5.2', 'Pointer Cancellation', 'A'),
  sc('2.5.3', 'Label in Name', 'A'),
  sc('2.5.4', 'Motion Actuation', 'A'),
  sc('3.1.1', 'Language of Page', 'A'),
  sc('3.1.2', 'Language of Parts', 'AA'),
  sc('3.2.1', 'On Focus', 'A'),
  sc('3.2.2', 'On Input', 'A'),
  sc('3.2.3', 'Consistent Navigation', 'AA'),
  sc('3.2.4', 'Consistent Identification', 'AA'),
  sc('3.3.1', 'Error Identification', 'A'),
  sc('3.3.2', 'Labels or Instructions', 'A'),
  sc('3.3.3', 'Error Suggestion', 'AA'),
  sc('3.3.4', 'Error Prevention (Legal, Financial, Data)', 'AA'),
  sc('4.1.1', 'Parsing', 'A'),
  sc('4.1.2', 'Name, Role, Value', 'A'),
  sc('4.1.3', 'Status Messages', 'AA'),
];

/**
 * Names of the success criteria the reports can label: the 50 A/AA ones plus a few outside that
 * target that axe rules can still be tagged with (AAA / WCAG 2.2), kept so their labels resolve.
 */
export const WCAG_CRITERIA: Record<string, string> = {
  ...Object.fromEntries(WCAG21_AA_CRITERIA.map((c) => [c.sc, c.name])),
  '1.4.6': 'Contrast (Enhanced)',
  '2.1.3': 'Keyboard (No Exception)',
  '2.5.8': 'Target Size (Minimum)',
};

const SC_TAG = /^wcag(\d)(\d)(\d+)$/;

/** axe tag → criterion: `wcag143` → "1.4.3", `wcag1410` → "1.4.10"; level tags like `wcag21aa` → undefined. */
export function wcagTagToCriterion(tag: string): string | undefined {
  const match = SC_TAG.exec(tag);
  return match ? `${match[1]}.${match[2]}.${match[3]}` : undefined;
}

function compareCriteria(a: string, b: string): number {
  return a.localeCompare(b, 'en', { numeric: true });
}

/** Success criteria a rule is tagged with, sorted numerically ("1.4.3" before "1.4.10"). */
export function wcagCriteriaOfTags(tags: readonly string[]): string[] {
  const criteria = new Set<string>();
  for (const tag of tags) {
    const criterion = wcagTagToCriterion(tag);
    if (criterion) criteria.add(criterion);
  }
  return [...criteria].sort(compareCriteria);
}

/** "1.4.3 Contrast (Minimum)"; an unknown criterion keeps just its number. */
export function wcagLabel(criterion: string): string {
  const name = WCAG_CRITERIA[criterion];
  return name ? `${criterion} ${name}` : criterion;
}

/**
 * W3C "Understanding WCAG 2.1" page of a criterion (e.g. 4.1.2 → …/name-role-value.html). Unknown
 * criteria fall back to the WCAG 2.1 quick reference.
 */
export function wcagUnderstandingUrl(criterion: string): string {
  const name = WCAG_CRITERIA[criterion];
  if (!name) return 'https://www.w3.org/WAI/WCAG21/quickref/';
  // The kebab-cased criterion name is the W3C slug (also for 1.2.1, "Audio-only and Video-only (Prerecorded)").
  const slug = name
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, '-')
    .replaceAll(/(^-|-$)/g, '');
  // 2.5.8 is a WCAG 2.2 criterion: its page only exists under WCAG22.
  const version = criterion === '2.5.8' ? 'WCAG22' : 'WCAG21';
  return `https://www.w3.org/WAI/${version}/Understanding/${slug}.html`;
}
