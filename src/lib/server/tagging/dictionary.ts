import type { Severity, TagCategory } from './types';

export type DictionaryEntry = {
	/** Canonical tag name, stored in `tags.name`. Also matched as a pattern. */
	name: string;
	category: TagCategory;
	/** Extra spellings matched against the text, all case-insensitive. */
	aliases?: string[];
	/** Severity this tag contributes when it matches. Absent means no contribution. */
	severity?: Severity;
};

/**
 * Rule-based dictionary matched against article title + summary at ingestion time.
 *
 * This is the tuning surface of the tagging system: adding an entry here is
 * enough for it to start being extracted, no migration needed. CVEs are not
 * listed — they are extracted dynamically by regex in `extract.ts`.
 */
export const DICTIONARY: DictionaryEntry[] = [
	// --- threat_actor -------------------------------------------------------
	// Named intrusion sets and ransomware operations (the crew, not the payload).
	{ name: 'APT28', category: 'threat_actor', aliases: ['Fancy Bear', 'Forest Blizzard', 'Sofacy'] },
	{
		name: 'APT29',
		category: 'threat_actor',
		aliases: ['Cozy Bear', 'Midnight Blizzard', 'Nobelium']
	},
	{ name: 'APT41', category: 'threat_actor', aliases: ['Barium', 'Winnti'] },
	{ name: 'Lazarus Group', category: 'threat_actor', aliases: ['Lazarus', 'Hidden Cobra'] },
	{ name: 'Kimsuky', category: 'threat_actor', aliases: ['Emerald Sleet'] },
	{ name: 'Sandworm', category: 'threat_actor', aliases: ['Seashell Blizzard'] },
	{ name: 'Turla', category: 'threat_actor', aliases: ['Secret Blizzard'] },
	{ name: 'Volt Typhoon', category: 'threat_actor' },
	{ name: 'Salt Typhoon', category: 'threat_actor' },
	{ name: 'Mustang Panda', category: 'threat_actor' },
	{ name: 'Charming Kitten', category: 'threat_actor', aliases: ['APT35', 'Mint Sandstorm'] },
	{ name: 'Scattered Spider', category: 'threat_actor', aliases: ['UNC3944', 'Octo Tempest'] },
	{ name: 'FIN7', category: 'threat_actor', aliases: ['Carbanak'] },
	{ name: 'Lapsus$', category: 'threat_actor', aliases: ['Lapsus'] },
	{ name: 'LockBit', category: 'threat_actor' },
	{ name: 'BlackCat', category: 'threat_actor', aliases: ['ALPHV'] },
	{ name: 'Cl0p', category: 'threat_actor', aliases: ['Clop'] },
	{ name: 'Akira', category: 'threat_actor' },
	{ name: 'Qilin', category: 'threat_actor', aliases: ['Agenda'] },
	{ name: 'RansomHub', category: 'threat_actor' },
	// Matched on the full name: a bare "Play" would fire on "Google Play".
	{ name: 'Play ransomware', category: 'threat_actor', aliases: ['PlayCrypt'] },
	{ name: 'Medusa', category: 'threat_actor' },
	{ name: 'Black Basta', category: 'threat_actor' },

	// --- malware ------------------------------------------------------------
	// Tooling, loaders, stealers, RATs and implants.
	{ name: 'Cobalt Strike', category: 'malware' },
	{ name: 'Sliver', category: 'malware' },
	{ name: 'Brute Ratel', category: 'malware' },
	{ name: 'Emotet', category: 'malware' },
	{ name: 'QakBot', category: 'malware', aliases: ['QBot'] },
	{ name: 'IcedID', category: 'malware' },
	{ name: 'TrickBot', category: 'malware' },
	{ name: 'BumbleBee', category: 'malware' },
	{ name: 'Pikabot', category: 'malware' },
	{ name: 'DarkGate', category: 'malware' },
	{ name: 'Latrodectus', category: 'malware' },
	{ name: 'SmokeLoader', category: 'malware' },
	{ name: 'Amadey', category: 'malware' },
	{ name: 'Gootloader', category: 'malware' },
	{ name: 'SocGholish', category: 'malware' },
	{ name: 'RedLine', category: 'malware', aliases: ['RedLine Stealer'] },
	{ name: 'Lumma', category: 'malware', aliases: ['LummaC2', 'Lumma Stealer'] },
	{ name: 'Vidar', category: 'malware' },
	{ name: 'Raccoon Stealer', category: 'malware' },
	{ name: 'Rhadamanthys', category: 'malware' },
	{ name: 'AsyncRAT', category: 'malware' },
	{ name: 'Remcos', category: 'malware' },
	{ name: 'njRAT', category: 'malware' },
	{ name: 'Agent Tesla', category: 'malware' },
	{ name: 'PlugX', category: 'malware' },
	{ name: 'ShadowPad', category: 'malware' },
	{ name: 'Ursnif', category: 'malware', aliases: ['Gozi'] },
	{ name: 'DanaBot', category: 'malware' },
	{ name: 'Mirai', category: 'malware' },

	// --- ttp ----------------------------------------------------------------
	{ name: 'zero-day', category: 'ttp', aliases: ['zero day', '0-day', '0day'], severity: 'urgent' },
	{
		name: 'actively exploited',
		category: 'ttp',
		aliases: ['exploited in the wild', 'exploitation in the wild', 'under active exploitation'],
		severity: 'urgent'
	},
	{ name: 'wormable', category: 'ttp', severity: 'urgent' },
	{
		name: 'emergency patch',
		category: 'ttp',
		aliases: ['out-of-band patch', 'emergency update'],
		severity: 'urgent'
	},
	{
		name: 'KEV',
		category: 'ttp',
		aliases: ['Known Exploited Vulnerabilities'],
		severity: 'urgent'
	},
	{
		name: 'supply chain attack',
		category: 'ttp',
		aliases: ['supply-chain attack'],
		severity: 'important'
	},
	{ name: 'ransomware', category: 'ttp', severity: 'important' },
	{ name: 'data breach', category: 'ttp', aliases: ['data leak'], severity: 'important' },
	{
		name: 'remote code execution',
		category: 'ttp',
		aliases: ['RCE', 'arbitrary code execution'],
		severity: 'important'
	},
	{
		name: 'authentication bypass',
		category: 'ttp',
		aliases: ['auth bypass', 'MFA bypass', '2FA bypass'],
		severity: 'important'
	},
	{ name: 'privilege escalation', category: 'ttp', aliases: ['privesc'], severity: 'important' },
	{ name: 'proof of concept', category: 'ttp', aliases: ['PoC exploit', 'public exploit'] },
	{ name: 'phishing', category: 'ttp', aliases: ['spear phishing', 'spear-phishing'] },
	{ name: 'business email compromise', category: 'ttp', aliases: ['BEC'] },
	{ name: 'social engineering', category: 'ttp' },
	{ name: 'malvertising', category: 'ttp' },
	{ name: 'typosquatting', category: 'ttp' },
	{ name: 'watering hole', category: 'ttp' },
	{ name: 'credential stuffing', category: 'ttp' },
	{ name: 'brute force', category: 'ttp', aliases: ['password spraying'] },
	{ name: 'SQL injection', category: 'ttp', aliases: ['SQLi'] },
	{ name: 'cross-site scripting', category: 'ttp', aliases: ['XSS'] },
	{ name: 'path traversal', category: 'ttp', aliases: ['directory traversal'] },
	{ name: 'deserialization', category: 'ttp', aliases: ['insecure deserialization'] },
	{ name: 'server-side request forgery', category: 'ttp', aliases: ['SSRF'] },
	{ name: 'lateral movement', category: 'ttp' },
	{ name: 'living off the land', category: 'ttp', aliases: ['LOLBin', 'LOLBAS'] },
	{ name: 'command and control', category: 'ttp', aliases: ['C2 server', 'C&C server'] },
	{ name: 'initial access broker', category: 'ttp' },
	{ name: 'EDR evasion', category: 'ttp', aliases: ['EDR killer', 'BYOVD'] },
	{ name: 'session hijacking', category: 'ttp', aliases: ['cookie theft', 'token theft'] },
	{ name: 'infostealer', category: 'ttp', aliases: ['information stealer', 'info-stealer'] },
	{ name: 'backdoor', category: 'ttp' },
	{ name: 'botnet', category: 'ttp' },
	{ name: 'wiper', category: 'ttp' },
	{ name: 'cryptojacking', category: 'ttp', aliases: ['cryptomining', 'coinminer'] },
	{ name: 'DDoS', category: 'ttp', aliases: ['distributed denial of service'] },
	{ name: 'insider threat', category: 'ttp' },

	// --- sector -------------------------------------------------------------
	{ name: 'critical infrastructure', category: 'sector' },
	{ name: 'healthcare', category: 'sector', aliases: ['hospital', 'health care'] },
	{ name: 'finance', category: 'sector', aliases: ['banking', 'financial services', 'bank'] },
	{ name: 'government', category: 'sector', aliases: ['public sector', 'federal agency'] },
	{ name: 'defense', category: 'sector', aliases: ['military', 'defence'] },
	{ name: 'energy', category: 'sector', aliases: ['oil and gas', 'power grid'] },
	{ name: 'telecom', category: 'sector', aliases: ['telecommunications', 'telco'] },
	{ name: 'education', category: 'sector', aliases: ['university', 'school district'] },
	{ name: 'retail', category: 'sector', aliases: ['e-commerce', 'ecommerce'] },
	{ name: 'manufacturing', category: 'sector', aliases: ['industrial'] },
	{ name: 'transportation', category: 'sector', aliases: ['logistics', 'shipping', 'rail'] },
	{ name: 'aviation', category: 'sector', aliases: ['airline', 'airport'] },
	{ name: 'water utilities', category: 'sector', aliases: ['water treatment'] },
	{ name: 'pharmaceutical', category: 'sector', aliases: ['pharma', 'biotech'] },
	{ name: 'insurance', category: 'sector', aliases: ['insurer'] },
	{ name: 'legal', category: 'sector', aliases: ['law firm'] },
	{ name: 'media', category: 'sector', aliases: ['broadcaster', 'newspaper'] },
	{ name: 'cryptocurrency', category: 'sector', aliases: ['crypto exchange', 'DeFi', 'Web3'] },

	// --- region -------------------------------------------------------------
	{ name: 'Russia', category: 'region', aliases: ['Russian'] },
	{ name: 'China', category: 'region', aliases: ['Chinese'] },
	{ name: 'North Korea', category: 'region', aliases: ['North Korean', 'DPRK'] },
	{ name: 'Iran', category: 'region', aliases: ['Iranian'] },
	{ name: 'Ukraine', category: 'region', aliases: ['Ukrainian'] },
	{ name: 'United States', category: 'region', aliases: ['U.S.', 'USA', 'American'] },
	{ name: 'United Kingdom', category: 'region', aliases: ['U.K.', 'Britain', 'British'] },
	{ name: 'European Union', category: 'region', aliases: ['EU', 'Europe'] },
	{ name: 'Israel', category: 'region', aliases: ['Israeli'] },
	{ name: 'India', category: 'region', aliases: ['Indian'] },
	{ name: 'Taiwan', category: 'region', aliases: ['Taiwanese'] },
	{ name: 'South Korea', category: 'region', aliases: ['South Korean'] },
	{ name: 'Japan', category: 'region', aliases: ['Japanese'] },
	{ name: 'Germany', category: 'region', aliases: ['German'] },
	{ name: 'France', category: 'region', aliases: ['French'] },
	{ name: 'Spain', category: 'region', aliases: ['Spanish'] },
	{ name: 'Brazil', category: 'region', aliases: ['Brazilian'] },
	{ name: 'Middle East', category: 'region' },
	{ name: 'Southeast Asia', category: 'region' },
	{ name: 'Latin America', category: 'region' },
	{ name: 'Africa', category: 'region', aliases: ['African'] }
];
