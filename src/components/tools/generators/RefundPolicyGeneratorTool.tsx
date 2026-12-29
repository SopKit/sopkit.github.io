"use client";

import { useState } from "react";
import { PackageOpen } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { buildRefundPolicy, MARKETS, refundConflicts, type RefundInput, type Sold } from "@/lib/writers/refund-policy";
import { AreaRow, CheckRow, ChoiceRow, DraftPanel, TextRow, useToday } from "./writer-kit";

const START: Omit<RefundInput, "dateStyle"> = {
	store: "",
	email: "",
	address: "",
	date: "",
	market: "uk",
	sold: { goods: true, digital: false, services: false },
	windowDays: "30",
	refundDays: "14",
	postage: "buyer",
	opened: "tried",
	exchanges: true,
	excluded: "Personalised or made-to-order items\nFood and other goods that spoil\nSealed hygiene items, once opened",
	officer: "",
};

const SOLD: { id: Sold; label: string }[] = [
	{ id: "goods", label: "Physical goods" },
	{ id: "digital", label: "Downloads or licence keys" },
	{ id: "services", label: "Services or bookings" },
];

export default function RefundPolicyGeneratorTool() {
	const { today, dateStyle } = useToday();
	const [form, setForm] = useState(START);
	const set = <K extends keyof typeof START>(key: K) => (value: (typeof START)[K]) => setForm((c) => ({ ...c, [key]: value }));
	const input: RefundInput = { ...form, date: form.date || today, dateStyle };
	const conflicts = refundConflicts(input);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<PackageOpen className="h-4 w-4" aria-hidden="true" />} title="Your shop" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="Store name" value={form.store} onChange={set("store")} />
							<TextRow label="Support email" value={form.email} onChange={set("email")} inputMode="email" />
							<ChoiceRow label="Most customers are in" value={form.market} onChange={set("market")} options={MARKETS} />
							<TextRow label="Date" type="date" value={input.date} onChange={set("date")} />
						</div>
						<TextRow label="Returns address (optional)" value={form.address} onChange={set("address")} />
						{form.market === "india" ? <TextRow label="Grievance officer" value={form.officer} onChange={set("officer")} hint="Name an e-commerce business in India has to publish" /> : null}
						<fieldset>
							<legend className="mb-1 text-sm font-medium">You sell</legend>
							{SOLD.map((item) => (
								<CheckRow key={item.id} label={item.label} checked={form.sold[item.id]} onChange={(checked) => setForm((c) => ({ ...c, sold: { ...c.sold, [item.id]: checked } }))} />
							))}
						</fieldset>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Your terms" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="Days to return an item" value={form.windowDays} onChange={set("windowDays")} inputMode="numeric" hint="0 means no change-of-mind returns" />
							<TextRow label="Days to pay the refund" value={form.refundDays} onChange={set("refundDays")} inputMode="numeric" />
							<ChoiceRow
								label="Return postage"
								value={form.postage}
								onChange={set("postage")}
								options={[
									{ value: "buyer", label: "Customer pays" },
									{ value: "seller", label: "We pay" },
								]}
							/>
							<ChoiceRow
								label="State of returned items"
								value={form.opened}
								onChange={set("opened")}
								options={[
									{ value: "tried", label: "May be opened and tried" },
									{ value: "unused", label: "Unused, in its packaging" },
								]}
							/>
						</div>
						<AreaRow label="Items you cannot take back" value={form.excluded} onChange={set("excluded")} hint="One per line. Faulty items are always covered." />
						<CheckRow label="Explain how to swap a size or colour" checked={form.exchanges} onChange={set("exchanges")} />
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Check against the law" />
						<div role="status">
							{conflicts.length === 0 ? (
								<p className="text-sm">None of your terms clashes with the rules this tool checks.</p>
							) : (
								<ul className="list-disc space-y-2 pl-5 text-sm">
									{conflicts.map((item) => (
										<li key={item}>{item}</li>
									))}
								</ul>
							)}
						</div>
					</ToolPanel>
					<DraftPanel
						title="Your refund policy"
						draft={buildRefundPolicy(input)}
						filename="refund-policy.txt"
						printable
						tall
						note="A starting draft, not legal advice. It covers sales to consumers, not to other businesses."
					/>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
