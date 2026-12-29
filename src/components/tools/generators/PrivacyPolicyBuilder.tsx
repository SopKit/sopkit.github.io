"use client";

import { useState } from "react";
import { ScrollText } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { buildPrivacyPolicy, PRACTICES, privacyTodo, type PrivacyInput } from "@/lib/writers/privacy-policy";
import { AreaRow, CheckRow, ChoiceRow, DraftPanel, TextRow, useToday } from "./writer-kit";

const START: Omit<PrivacyInput, "dateStyle"> = {
	site: "",
	url: "",
	owner: "",
	address: "",
	email: "",
	date: "",
	practices: { logs: true, contact: true, accounts: false, newsletter: false, orders: false, comments: false, analytics: true, ads: false, embeds: false },
	analyticsName: "Google Analytics",
	adsName: "Google AdSense",
	paymentName: "",
	embedNames: "YouTube",
	otherProviders: "",
	retention: "",
	gdpr: true,
	california: false,
	sharesForAds: true,
	india: false,
	children: "none",
};

export default function PrivacyPolicyBuilder() {
	const { today, dateStyle } = useToday();
	const [form, setForm] = useState(START);
	const set = <K extends keyof typeof START>(key: K) => (value: (typeof START)[K]) => setForm((c) => ({ ...c, [key]: value }));
	const input: PrivacyInput = { ...form, date: form.date || today, dateStyle };
	const todo = privacyTodo(input);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<ScrollText className="h-4 w-4" aria-hidden="true" />} title="Your site" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="Site or app name" value={form.site} onChange={set("site")} />
							<TextRow label="Address of the site" value={form.url} onChange={set("url")} placeholder="example.com" inputMode="url" />
							<TextRow label="Who runs it" value={form.owner} onChange={set("owner")} hint="Legal name of the person or company" />
							<TextRow label="Email for privacy questions" value={form.email} onChange={set("email")} inputMode="email" />
							<TextRow label="Postal address (optional)" value={form.address} onChange={set("address")} />
							<TextRow label="Date" type="date" value={input.date} onChange={set("date")} />
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="What the site does" subtitle="Tick only what is true. Each tick adds a paragraph." />
						{PRACTICES.map((practice) => (
							<div key={practice.id} className="space-y-2">
								<CheckRow
									label={practice.label}
									hint={practice.hint}
									checked={form.practices[practice.id]}
									onChange={(checked) => setForm((c) => ({ ...c, practices: { ...c.practices, [practice.id]: checked } }))}
								/>
								{practice.id === "analytics" && form.practices.analytics ? <TextRow label="Analytics service" value={form.analyticsName} onChange={set("analyticsName")} /> : null}
								{practice.id === "ads" && form.practices.ads ? <TextRow label="Ad network" value={form.adsName} onChange={set("adsName")} /> : null}
								{practice.id === "orders" && form.practices.orders ? <TextRow label="Payment company" value={form.paymentName} onChange={set("paymentName")} placeholder="Stripe, Razorpay, PayPal" /> : null}
								{practice.id === "embeds" && form.practices.embeds ? <TextRow label="Embedded services" value={form.embedNames} onChange={set("embedNames")} /> : null}
							</div>
						))}
						<TextRow label="Other companies that get visitor data (optional)" value={form.otherProviders} onChange={set("otherProviders")} placeholder="Mailchimp, Cloudflare" />
						<AreaRow label="How long you keep data" value={form.retention} onChange={set("retention")} placeholder="We delete messages after one year and keep order records for seven years for tax" />
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Where your visitors are" />
						<CheckRow label="EU, EEA or UK (GDPR)" checked={form.gdpr} onChange={set("gdpr")} hint="Adds legal grounds, rights, transfers and complaints" />
						<CheckRow label="California (CCPA)" checked={form.california} onChange={set("california")} hint="The law covers for-profit businesses above certain size limits" />
						{form.california && form.practices.ads ? (
							<CheckRow label="My ad partners use visitor data for personalised ads" checked={form.sharesForAds} onChange={set("sharesForAds")} />
						) : null}
						<CheckRow label="India (DPDP Act, 2023)" checked={form.india} onChange={set("india")} hint="Adds access, correction, erasure, nomination and complaint" />
						<ChoiceRow
							label="Children"
							value={form.children}
							onChange={set("children")}
							options={[
								{ value: "none", label: "Not aimed at children" },
								{ value: "yes", label: "Partly for children" },
							]}
						/>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<DraftPanel
						title="Your privacy policy"
						draft={buildPrivacyPolicy(input)}
						filename="privacy-policy.txt"
						printable
						tall
						note="A starting draft, not legal advice, and no draft makes a site compliant by itself. Have a lawyer read it if you sell online, handle health or money data, or serve children."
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
