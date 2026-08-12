/**
 * Written out in full rather than composed: Tailwind only ships classes it can
 * see as literals in the source.
 *
 * Two levels only. The categories that name a concrete threat get mustard; the
 * contextual ones stay neutral so they read as metadata. Red is absent: it was
 * reserved for severity, and nothing has claimed it since severity was dropped.
 */
export const CATEGORY_STYLES: Record<string, string> = {
	threat_actor: 'border-mustard/40 text-mustard',
	malware: 'border-mustard/40 text-mustard',
	cve: 'border-mustard/40 text-mustard',
	ttp: 'border-border text-text-secondary',
	sector: 'border-border text-text-muted',
	region: 'border-border text-text-muted',
	other: 'border-border text-text-muted'
};

/** Selected filter chips invert into a solid block instead of picking up an
 *  accent: mustard already means "named threat" on the cards, so it cannot
 *  double as a UI state. */
export const CHIP_SELECTED = 'border-text bg-text text-ink';

export const CHIP_UNSELECTED =
	'border-border text-text-secondary hover:border-text-muted hover:text-text';
