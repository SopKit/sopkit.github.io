/**
 * Privacy hub grouping for src/app/(privacy-tools)/privacy-tools/page.tsx.
 *
 * Kept in a pure data module (no component imports) so tests can verify
 * coverage without rendering a client component: every tool in the
 * `privacy-tools` registry category must appear in exactly one group,
 * and every grouped id must resolve to a real registry tool. The groups
 * are derived from the tool ids/names only — no tool is renamed or
 * invented.
 */
export interface PrivacyHubGroup {
	heading: string;
	blurb: string;
	toolIds: string[];
}

export const PRIVACY_HUB_GROUPS: PrivacyHubGroup[] = [
	{
		heading: "Detect & check",
		blurb: "Risky links, weak passwords, a site's headers and certificate, and labels or habits that point to AI.",
		toolIds: [
			"ai-text-detector",
			"ai-image-detector",
			"phishing-url-checker",
			"domain-reputation-checker",
			"security-headers-checker",
			"ssl-certificate-checker",
			"data-breach-checker",
			"password-strength-checker",
		],
	},
	{
		heading: "Email safety & deliverability",
		blurb: "Check addresses and sender records, read the header of a mail you received, and see which wording rules a draft breaks.",
		toolIds: [
			"email-validator",
			"email-deliverability-checker",
			"email-header-analyzer",
			"email-subject-line-tester",
			"email-preview-generator",
			"spam-word-checker",
		],
	},
	{
		heading: "Compliance & policies",
		blurb: "Take personal data out of a text, and draft banners, checklists, records and notices.",
		toolIds: [
			"pii-scrubber",
			"cookie-consent-generator",
			"gdpr-compliance-checker",
			"data-retention-policy-generator",
			"breach-notification-generator",
			"data-anonymization-report-generator",
		],
	},
];
