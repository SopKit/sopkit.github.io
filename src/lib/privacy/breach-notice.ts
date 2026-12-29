/**
 * Drafts for reporting a personal data breach. Contents follow GDPR Articles 33(3) and 34(2) and rule 7 of India's
 * DPDP Rules, 2025 (G.S.R. 846(E), 13 November 2025). Nothing is claimed that the writer did not enter: gaps stay visible.
 */

export type NoticeKind = "gdpr-authority" | "gdpr-people" | "dpdp-people" | "dpdp-board" | "staff";

export const NOTICE_KINDS: { value: NoticeKind; label: string; when: string }[] = [
	{ value: "gdpr-authority", label: "GDPR: to the supervisory authority (Art. 33)", when: "Within 72 hours of becoming aware, unless a risk to people is unlikely. Later reports must give the reason for the delay." },
	{ value: "gdpr-people", label: "GDPR: to the people affected (Art. 34)", when: "Without undue delay, if a high risk to people is likely." },
	{ value: "dpdp-people", label: "India DPDP: to each person affected (rule 7(1))", when: "Without delay, for any personal data breach. Rule 7 applies from May 2027." },
	{ value: "dpdp-board", label: "India DPDP: to the Data Protection Board (rule 7(2))", when: "First description without delay, the detailed report within 72 hours. Rule 7 applies from May 2027." },
	{ value: "staff", label: "Internal notice to staff", when: "As soon as staff may get questions." },
];

export interface BreachFacts {
	organisation: string;
	/** datetime-local values such as 2026-12-29T14:30, or empty. */
	aware: string;
	occurred: string;
	where: string;
	what: string;
	data: string;
	people: string;
	records: string;
	consequences: string;
	done: string;
	planned: string;
	advice: string;
	contact: string;
	delayReason: string;
	cause: string;
}

export const EMPTY_FACTS: BreachFacts = { organisation: "", aware: "", occurred: "", where: "", what: "", data: "", people: "", records: "", consequences: "", done: "", planned: "", advice: "", contact: "", delayReason: "", cause: "" };

export const EXAMPLE_FACTS: BreachFacts = {
	organisation: "Example Shop Ltd",
	aware: "2026-12-29T09:15",
	occurred: "27 December 2026, about 22:00, until 29 December 2026, 08:40",
	where: "Order database on our hosting server",
	what: "An unknown person used a stolen staff password to open our order system and copied a list of orders.",
	data: "names, delivery addresses, email addresses and the items ordered. No passwords and no card numbers were in the list",
	people: "1,240",
	records: "1,611 orders",
	consequences: "The copied details could be used for convincing fake messages about a delivery or refund.",
	done: "The staff account was locked on 29 December at 08:40 and all staff passwords were reset. The server logs were saved.",
	planned: "Two-step sign-in for all staff accounts by 5 January 2027.",
	advice: "Do not open links in messages about a refund or delivery, even if they name your order. Go to our website yourself. We will never ask for your card number or a one-time code.",
	contact: "Asha Menon, privacy@example.com, +91 80 0000 0000",
	delayReason: "",
	cause: "A staff password that had also been used on another website.",
};

const pad = (n: number) => String(n).padStart(2, "0");
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** Works on the wall-clock time the visitor entered, so no time zone is assumed. */
export function addHours(local: string, hours: number): string | null {
	const m = local.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
	if (!m) return null;
	const t = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4] + hours, +m[5]));
	return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}T${pad(t.getUTCHours())}:${pad(t.getUTCMinutes())}`;
}

export function dateWords(local: string): string {
	const m = local.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})/);
	return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}, ${m[4]}` : "";
}

export function breachNotice(kind: NoticeKind, f: BreachFacts): string {
	const or = (value: string, gap: string) => value.trim() || `[${gap}]`;
	const org = or(f.organisation, "name of the organisation");
	const aware = dateWords(f.aware) || "[date and time you became aware]";
	const occurred = or(f.occurred, "date and time, or period, of the breach");
	const what = or(f.what, "what happened, in two or three sentences");
	const data = or(f.data, "kinds of data, such as names, email addresses, passwords");
	const people = or(f.people, "approximate number");
	const effects = or(f.consequences, "what this can lead to for the people concerned");
	const done = or(f.done, "what has been done so far");
	const planned = or(f.planned, "what comes next, and by when");
	const contact = or(f.contact, "name, email and phone of a person who can answer");
	const advice = or(f.advice, "what people can do to protect themselves");

	switch (kind) {
		case "gdpr-authority":
			return `Notification of a personal data breach under Article 33 GDPR

Controller: ${org}
Contact for further information: ${contact}
Became aware: ${aware}
${f.delayReason.trim() ? `Reason for reporting after 72 hours: ${f.delayReason.trim()}\n` : ""}
1. Nature of the breach (Art. 33(3)(a))
${what}
When: ${occurred}
Where: ${or(f.where, "system or place")}
Kinds of data: ${data}
People concerned, approximately: ${people}
Records concerned, approximately: ${or(f.records, "approximate number of records")}

2. Contact point (Art. 33(3)(b))
${contact}

3. Likely consequences (Art. 33(3)(c))
${effects}

4. Measures taken or proposed (Art. 33(3)(d))
Taken: ${done}
Proposed: ${planned}

5. Information to the people concerned (Art. 34)
[Told on (date) by (email, letter, notice) / not told, because (reason)]

Where information is missing above, we will send it in phases without undue further delay (Art. 33(4)).
`;
		case "gdpr-people":
			return `Subject: Your personal data at ${org}: a security incident

We are writing because an incident at ${org} concerns your personal data.

What happened
${what}
It happened on: ${occurred}

Which of your data is concerned
${data}

What this can mean for you
${effects}

What we have done
${done}
${f.planned.trim() ? `Next: ${planned}\n` : ""}
What you can do
${advice}

Questions
${contact}
`;
		case "dpdp-people":
			return `Subject: Personal data breach at ${org}

We inform you of a breach of personal data, as rule 7(1) of the Digital Personal Data Protection Rules, 2025 requires.

(a) What happened, its extent and timing
${what}
Data concerned: ${data}
Time of the breach: ${occurred}

(b) What this can mean for you
${effects}

(c) What we are doing to reduce the risk
${done}
${f.planned.trim() ? `Next: ${planned}\n` : ""}
(d) What you can do to protect yourself
${advice}

(e) Who answers your questions
${contact}
`;
		case "dpdp-board":
			return `To: Data Protection Board of India
Intimation of a personal data breach, rule 7(2) of the Digital Personal Data Protection Rules, 2025

Data Fiduciary: ${org}
Contact: ${contact}
Became aware: ${aware}

PART A: without delay (rule 7(2)(a))
Nature: ${what}
Extent: ${people} Data Principals, ${or(f.records, "number of records")}. Data concerned: ${data}
Timing: ${occurred}
Location: ${or(f.where, "system or place of occurrence")}
Likely impact: ${effects}

PART B: within 72 hours of becoming aware (rule 7(2)(b))
(i) Updated details of Part A: [changes since Part A, or "none"]
(ii) Events, circumstances and reasons that led to the breach: ${or(f.cause, "facts found so far")}
(iii) Measures implemented or proposed to mitigate risk: ${done}
(iv) Findings about the person who caused the breach: [findings, or "none so far"]
(v) Remedial measures to prevent recurrence: ${planned}
(vi) Intimations given to affected Data Principals: [number told, on which date, by which channel]
`;
		case "staff":
			return `Subject: Security incident, what you need to know

On ${aware} we became aware of a security incident at ${org}.

What we know
${what}
Data concerned: ${data}

What has been done
${done}

What we ask of you
Do not post or comment about this outside the company. Send every question from customers or journalists to: ${contact}
Keep all emails, logs and devices that may be connected with it, and do not delete anything.
If you notice something unusual or remember something that may matter, tell the contact above at once.
`;
	}
}

export const gaps = (text: string): string[] => [...new Set(text.match(/\[[^\]\n]+\]/g) ?? [])];
