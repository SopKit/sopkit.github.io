"use client";

import { useState } from "react";
import { Scale } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { MARKETS } from "@/lib/writers/refund-policy";
import { buildTerms, FEATURES, termsTodo, type TermsInput } from "@/lib/writers/terms";
import { CheckRow, ChoiceRow, DraftPanel, TextRow, useToday } from "./writer-kit";

const START: Omit<TermsInput, "dateStyle"> = {
	site: "",
	url: "",
	owner: "",
	address: "",
	email: "",
	date: "",
	features: { accounts: false, posts: false, sales: false, subscription: false, advice: false, links: true },
	audience: "consumers",
	market: "india",
	minAge: "18",
	refundPage: "",
	period: "month",
	cancelHow: "",
	topics: "",
	noticeDays: "30",
	law: "",
	courts: "",
	officer: "",
};

export default function TermsBuilder() {
	const { today, dateStyle } = useToday();
	const [form, setForm] = useState(START);
	const set = <K extends keyof typeof START>(key: K) => (value: (typeof START)[K]) => setForm((c) => ({ ...c, [key]: value }));
	const input: TermsInput = { ...form, date: form.date || today, dateStyle };
	const { features } = form;
	const todo = termsTodo(input);
	const needsOfficer = form.market === "india" && (features.sales || features.subscription || features.posts);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Scale className="h-4 w-4" aria-hidden="true" />} title="Your site" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="Site or app name" value={form.site} onChange={set("site")} />
							<TextRow label="Address of the site" value={form.url} onChange={set("url")} placeholder="example.com" inputMode="url" />
							<TextRow label="Who runs it" value={form.owner} onChange={set("owner")} hint="Legal name of the person or company" />
							<TextRow label="Contact email" value={form.email} onChange={set("email")} inputMode="email" />
							<TextRow label="Postal address" value={form.address} onChange={set("address")} hint="Required in many countries if you sell" />
							<TextRow label="Date" type="date" value={input.date} onChange={set("date")} />
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="What the site offers" subtitle="Each tick adds the section for it. Leave out what you do not have." />
						{FEATURES.map((feature) => (
							<div key={feature.id} className="space-y-3">
								<CheckRow
									label={feature.label}
									hint={feature.hint}
									checked={features[feature.id]}
									onChange={(checked) => setForm((c) => ({ ...c, features: { ...c.features, [feature.id]: checked } }))}
								/>
								{feature.id === "accounts" && features.accounts ? <TextRow label="Minimum age" value={form.minAge} onChange={set("minAge")} inputMode="numeric" /> : null}
								{feature.id === "sales" && features.sales ? <TextRow label="Address of your refund policy" value={form.refundPage} onChange={set("refundPage")} placeholder="example.com/refunds" inputMode="url" /> : null}
								{feature.id === "subscription" && features.subscription ? (
									<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
										<ChoiceRow
											label="Renews every"
											value={form.period}
											onChange={set("period")}
											options={[
												{ value: "month", label: "Month" },
												{ value: "year", label: "Year" },
											]}
										/>
										<TextRow label="How to cancel" value={form.cancelHow} onChange={set("cancelHow")} placeholder="under Settings > Plan" />
									</div>
								) : null}
								{feature.id === "advice" && features.advice ? <TextRow label="Subjects" value={form.topics} onChange={set("topics")} placeholder="diet and exercise" /> : null}
							</div>
						))}
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Users, law and courts" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ChoiceRow
								label="Who uses the site"
								value={form.audience}
								onChange={set("audience")}
								options={[
									{ value: "consumers", label: "Private people, or both" },
									{ value: "business", label: "Only businesses" },
								]}
							/>
							<ChoiceRow label="Most users are in" value={form.market} onChange={set("market")} options={MARKETS} />
							<TextRow label="Which law applies" value={form.law} onChange={set("law")} placeholder="India" hint="Usually the country or state you work from" />
							<TextRow label="Which courts" value={form.courts} onChange={set("courts")} placeholder="Patna" />
							{features.accounts || features.subscription ? <TextRow label="Days of notice before a change" value={form.noticeDays} onChange={set("noticeDays")} inputMode="numeric" /> : null}
							{needsOfficer ? <TextRow label="Grievance officer" value={form.officer} onChange={set("officer")} hint="Indian rules ask you to publish a name" /> : null}
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<DraftPanel
						title="Your terms"
						draft={buildTerms(input)}
						filename="terms-and-conditions.txt"
						printable
						tall
						note="A starting draft, not legal advice. Have a lawyer read it before you take payments, host other people's posts or serve several countries."
					>
						{todo.length > 0 ? (
							<div className="border-t border-(--color-border) pt-4">
								<p className="mb-2 text-sm font-medium">Before you publish</p>
								<ul className="list-disc space-y-2 pl-5 text-sm">
									{todo.map((item) => (
										<li key={item}>{item}</li>
									))}
								</ul>
							</div>
						) : null}
					</DraftPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
