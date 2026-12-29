/** Rows for a retention schedule. Periods with a source are legal minimums; the others are the writer's own decision. */

export type Region = "in" | "uk" | "us" | "eu";

export interface RetentionRow {
	data: string;
	period: string;
	reason: string;
}

export const REGIONS: { value: Region; label: string; laws: string }[] = [
	{ value: "in", label: "India", laws: "the Digital Personal Data Protection Act, 2023 and the tax and company laws of India" },
	{ value: "uk", label: "United Kingdom", laws: "the UK GDPR, the Data Protection Act 2018 and UK tax and company law" },
	{ value: "us", label: "United States", laws: "the federal and state laws that apply to us" },
	{ value: "eu", label: "European Union", laws: "the General Data Protection Regulation (EU) 2016/679 and the national laws of our member state" },
];

/**
 * Sources: Companies Act 2013 s.128(5); Income-tax Rules 2026 r.46(9); CGST Act 2017 s.36; CERT-In Directions of
 * 28 April 2022; DPDP Rules 2025 r.8(3); gov.uk "Company and accounting records" and "PAYE: keeping records";
 * irs.gov "How long should I keep records"; DOL Fact Sheet 21; 45 CFR 164.316(b)(2)(i); GDPR Art. 5(1)(e).
 */
const LEGAL: Record<Region, RetentionRow[]> = {
	in: [
		{ data: "Books of account and vouchers (company)", period: "8 financial years before the current one", reason: "Companies Act 2013, section 128(5)" },
		{ data: "Books kept for income tax", period: "7 tax years from the end of the tax year", reason: "Income-tax Rules 2026, rule 46(9)" },
		{ data: "GST accounts, invoices and records", period: "72 months from the due date of the annual return", reason: "CGST Act 2017, section 36" },
		{ data: "System logs of IT systems", period: "180 days, rolling", reason: "CERT-In Directions of 28 April 2022" },
		{ data: "Personal data and logs of how it was processed", period: "At least 1 year from the processing", reason: "DPDP Rules 2025, rule 8(3), in force from May 2027" },
	],
	uk: [
		{ data: "Company accounting records", period: "6 years from the end of the financial year", reason: "gov.uk, Company and accounting records" },
		{ data: "Payroll (PAYE) records", period: "3 years from the end of the tax year", reason: "gov.uk, PAYE: keeping records" },
	],
	us: [
		{ data: "Records behind a tax return", period: "3 years from filing, longer in some cases", reason: "IRS, How long should I keep records" },
		{ data: "Employment tax records", period: "4 years after the tax is due or paid", reason: "IRS, How long should I keep records" },
		{ data: "Payroll records", period: "3 years, time cards 2 years", reason: "Fair Labor Standards Act, DOL Fact Sheet 21" },
	],
	eu: [{ data: "Invoices and accounting records", period: "[period in the tax law of our member state]", reason: "National tax and commercial law" }],
};

const OWN: RetentionRow[] = [
	{ data: "Customer accounts", period: "While the account exists, then [90 days]", reason: "Contract with the customer" },
	{ data: "Support emails and chats", period: "[24 months] after the case is closed", reason: "Answering follow-up questions" },
	{ data: "Newsletter list", period: "Until the person unsubscribes", reason: "Consent. A note of the unsubscribe request is kept so that no more mail is sent" },
	{ data: "Job applications not successful", period: "[6 months] after the decision", reason: "Answering questions about the decision" },
	{ data: "Website statistics", period: "[14 months]", reason: "Comparing with the year before" },
	{ data: "Backups", period: "[30 days], then overwritten", reason: "Recovery after a failure" },
];

const HEALTH: Record<Region, RetentionRow> = {
	in: { data: "Patient records", period: "[period set by the rules for our kind of clinic]", reason: "Medical council and state rules" },
	uk: { data: "Patient records", period: "[period in the NHS Records Management Code of Practice]", reason: "Health records guidance" },
	us: { data: "Patient records", period: "[period set by our state]", reason: "State law. HIPAA itself sets no period for medical records" },
	eu: { data: "Patient records", period: "[period in the national law on patient records]", reason: "National health law" },
};
const HIPAA: RetentionRow = { data: "HIPAA policies and required documentation", period: "6 years from creation or last use, whichever is later", reason: "45 CFR 164.316(b)(2)(i)" };

export function defaultRows(region: Region, health: boolean): RetentionRow[] {
	return [...LEGAL[region], ...(health ? [HEALTH[region], ...(region === "us" ? [HIPAA] : [])] : []), ...OWN].map((r) => ({ ...r }));
}

export interface PolicyInput {
	company: string;
	owner: string;
	/** ISO date or empty. */
	date: string;
	region: Region;
	rows: RetentionRow[];
}

export function retentionPolicy({ company, owner, date, region, rows }: PolicyInput): string {
	const name = company.trim() || "[company name]";
	const who = owner.trim() || "[name or role]";
	const kept = rows.filter((r) => r.data.trim());
	const line = (r: RetentionRow, i: number) => `${i + 1}. ${r.data.trim()}\n   Kept: ${r.period.trim() || "[period]"}\n   Reason: ${r.reason.trim() || "[reason]"}`;
	return `DATA RETENTION POLICY
${name}

Effective from: ${date || "[date]"}
Responsible: ${who}

1. Purpose
This policy says how long ${name} keeps records and personal data, and what happens at the end of that time. It follows ${REGIONS.find((r) => r.value === region)?.laws}.

2. Scope
It covers paper and electronic records, email, databases, logs and backups, including data that service providers hold for us.

3. Rule
We keep personal data only as long as we need it for the purpose it was collected for, or as long as a law requires. When both apply, the longer period counts. If no period is listed for a kind of data, ${who} decides on one before the data is collected.

4. Retention schedule
${kept.map(line).join("\n")}

5. Deletion
At the end of a period we delete the data or make it anonymous within [30 days]. Paper is shredded. Data in backups disappears when the backup is overwritten, and a restored backup is cleaned again before use. Service providers must confirm deletion.

6. Legal hold
If a dispute, audit or investigation is under way or can be expected, ${who} stops deletion for the records concerned, notes the reason, and lifts the stop when the matter is closed.

7. Requests from individuals
When a person asks for deletion, we delete the data before the period ends unless a law requires us to keep it. We then tell the person which data stays and why.

8. Records and review
${who} keeps a list of what was deleted and when, without the deleted data itself. This policy is reviewed every 12 months and after any change in the law or in our systems.
`;
}

export const openItems = (text: string): string[] => [...new Set(text.match(/\[[^\]\n]+\]/g) ?? [])];
