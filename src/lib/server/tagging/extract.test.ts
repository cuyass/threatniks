import { describe, it, expect } from 'vitest';
import { extractTags } from './extract';
import { DICTIONARY } from './dictionary';

const names = (title: string, summary: string | null = null) =>
	extractTags(title, summary).map((tag) => tag.name);

describe('dictionary matching', () => {
	it('matches canonical names and aliases to the same tag', () => {
		expect(names('APT29 targets diplomats')).toContain('APT29');
		expect(names('Midnight Blizzard targets diplomats')).toContain('APT29');
	});

	it('is case-insensitive', () => {
		expect(names('COBALT STRIKE beacon found')).toContain('Cobalt Strike');
	});

	it('searches the summary as well as the title', () => {
		expect(
			names('Weekly roundup', 'Researchers attribute the intrusion to Lazarus Group')
		).toContain('Lazarus Group');
	});

	it('assigns the category declared in the dictionary', () => {
		const tags = extractTags('LockBit deploys Cobalt Strike against hospitals', null);
		const byName = new Map(tags.map((tag) => [tag.name, tag.category]));

		expect(byName.get('LockBit')).toBe('threat_actor');
		expect(byName.get('Cobalt Strike')).toBe('malware');
		expect(byName.get('healthcare')).toBe('sector');
	});

	it('matches plurals', () => {
		expect(names('Attackers rent out botnets')).toContain('botnet');
		expect(names('Two hospitals taken offline')).toContain('healthcare');
	});

	it('respects word boundaries', () => {
		expect(names('Reshuffling the deck')).not.toContain('Akira');
		expect(names('A new phishing kit')).toContain('phishing');
	});

	it('matches entries that do not end in a word character', () => {
		expect(names('Lapsus$ claims responsibility')).toContain('Lapsus$');
	});

	it('does not tag "Play" on unrelated mentions of the word', () => {
		expect(names('Malicious apps found on Google Play')).not.toContain('Play ransomware');
		expect(names('Play ransomware hits logistics firm')).toContain('Play ransomware');
	});

	it('reports each tag once even when several aliases match', () => {
		const matched = names('QakBot returns: the QBot operators rebuild their botnet');
		expect(matched.filter((name) => name === 'QakBot')).toHaveLength(1);
	});

	it('returns nothing for text with no known indicators', () => {
		expect(extractTags('A quiet week in the office', 'Nothing much happened.')).toEqual([]);
	});
});

describe('CVE extraction', () => {
	it('extracts CVE identifiers dynamically', () => {
		const tags = extractTags('Patch now: CVE-2026-1234 under attack', null);
		expect(tags).toContainEqual({ name: 'CVE-2026-1234', category: 'cve', confidence: 1 });
	});

	it('normalises casing and deduplicates', () => {
		const matched = names('cve-2026-1234 explained', 'Details on CVE-2026-1234 and CVE-2026-98765');
		expect(matched.filter((name) => name.startsWith('CVE-'))).toEqual([
			'CVE-2026-1234',
			'CVE-2026-98765'
		]);
	});

	it('ignores malformed identifiers', () => {
		expect(names('CVE-26-1 is not a real identifier')).toEqual([]);
	});
});

describe('dictionary integrity', () => {
	it('has no duplicate tag names', () => {
		const seen = DICTIONARY.map((entry) => entry.name);
		expect(new Set(seen).size).toBe(seen.length);
	});

	it('has no pattern claimed by two entries', () => {
		const patterns = DICTIONARY.flatMap((entry) =>
			[entry.name, ...(entry.aliases ?? [])].map((pattern) => pattern.toLowerCase())
		);
		expect(new Set(patterns).size).toBe(patterns.length);
	});
});
