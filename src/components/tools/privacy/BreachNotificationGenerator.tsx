"use client";

import { useMemo, useState } from "react";
import { Siren } from "lucide-react";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Choice } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { addHours, breachNotice, dateWords, EMPTY_FACTS, EXAMPLE_FACTS, gaps, NOTICE_KINDS, type BreachFacts, type NoticeKind } from "@/lib/privacy/breach-notice";
import { TextField, TextOutput } from "./parts";

const OUTSIDE: NoticeKind[] = ["gdpr-authority", "gdpr-people", "dpdp-people", "dpdp-board"];
/** Which questions matter for which notice. */
const FIELDS: { key: Exclude<keyof BreachFacts, "aware">; label: string; placeholder: string; long?: boolean; only?: NoticeKind[] }[] = [
	{ key: "organisation", label: "Organisation", placeholder: "Example Shop Ltd" },
	{ key: "contact", label: "Contact for questions", placeholder: "Name, email address, phone" },
	{ key: "occurred", label: "When it happened", placeholder: "27 December 2026, about 22:00", only: OUTSIDE },
	{ key: "where", label: "Where", placeholder: "Order database on our hosting server", only: ["gdpr-authority", "dpdp-board"] },
	{ key: "what", label: "What happened", placeholder: "Two or three plain sentences", long: true },
	{ key: "data", label: "What data", placeholder: "names, delivery addresses, email addresses", long: true },
	{ key: "people", label: "Number of people", placeholder: "about 1,200", only: ["gdpr-authority", "dpdp-board"] },
	{ key: "records", label: "Number of records", placeholder: "about 1,600 orders", only: ["gdpr-authority", "dpdp-board"] },
	{ key: "consequences", label: "Likely consequences", placeholder: "What somebody could do with this data", long: true, only: OUTSIDE },
	{ key: "cause", label: "Cause and who did it, as far as known", placeholder: "A staff password that was also used elsewhere", long: true, only: ["dpdp-board"] },
	{ key: "done", label: "What you have done", placeholder: "Only what has really happened", long: true },
	{ key: "planned", label: "What you will do next", placeholder: "With a date", long: true, only: OUTSIDE },
	{ key: "advice", label: "What people should do now", placeholder: "Change the password, watch for fake messages", long: true, only: ["gdpr-people", "dpdp-people"] },
	{ key: "delayReason", label: "Reason, if you report later than 72 hours", placeholder: "Leave empty if you are in time", long: true, only: ["gdpr-authority"] },
];

export default function BreachNotificationGenerator() {
	const [kind, setKind] = useState<NoticeKind>("gdpr-authority");
	const [facts, setFacts] = useState<BreachFacts>(EMPTY_FACTS);
	const set = (key: keyof BreachFacts, value: string) => setFacts((old) => ({ ...old, [key]: value }));
	const text = useMemo(() => breachNotice(kind, facts), [kind, facts]);
	const open = gaps(text);
	const info = NOTICE_KINDS.find((k) => k.value === kind);
	const deadline = addHours(facts.aware, 72);
	const timed = kind === "gdpr-authority" || kind === "dpdp-board";

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle icon={<Siren className="h-4 w-4" aria-hidden="true" />} title="Which notice" />
				<Choice id="breach-kind" label="Notice" value={kind} onChange={setKind} options={NOTICE_KINDS.map((k) => ({ value: k.value, label: k.label }))} hint={info?.when} />
				<ToolField label="When you became aware of it" type="datetime-local" value={facts.aware} onChange={(e) => set("aware", e.target.value)} hint="Your local time." />
				{timed && (
					<p role="status" className="text-sm font-medium">
						{deadline ? `72 hours end on ${dateWords(deadline)}. Weekends and holidays count.` : "Enter the time to see when the 72 hours end."}
					</p>
				)}
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="Facts" subtitle="Write only what you know. Anything you leave empty stays visible in the text as a gap." />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					{FIELDS.filter((f) => !f.only || f.only.includes(kind)).map((f) =>
						f.long ? (
							<div key={f.key} className="sm:col-span-2">
								<TextField id={`breach-${f.key}`} label={f.label} value={facts[f.key]} onChange={(v) => set(f.key, v)} placeholder={f.placeholder} />
							</div>
						) : (
							<ToolField key={f.key} label={f.label} value={facts[f.key]} onChange={(e) => set(f.key, e.target.value)} placeholder={f.placeholder} autoComplete="off" />
						),
					)}
				</div>
				<div className="flex flex-wrap gap-2">
					<Button type="button" variant="outline" size="lg" className="min-h-11" onClick={() => setFacts(EXAMPLE_FACTS)}>
						Load example
					</Button>
					<Button type="button" variant="ghost" size="lg" className="min-h-11" onClick={() => setFacts(EMPTY_FACTS)}>
						Clear
					</Button>
				</div>
			</ToolPanel>
			<ToolPanel>
				<p role="status" className="text-sm font-medium">
					{open.length === 0 ? "No gaps left." : `${open.length} ${open.length === 1 ? "gap" : "gaps"} left: ${open.join(", ")}`}
				</p>
				<TextOutput label="Draft" text={text} fileName={`breach-notice-${kind}.txt`} what="the notice" />
				<p className="text-xs text-(--color-text-secondary)">A draft and not legal advice. Most authorities have their own online form, which this text helps you fill in. Other rules may apply as well, such as the 6-hour report to CERT-In in India or duties to customers in your contracts.</p>
			</ToolPanel>
		</ToolShell>
	);
}
