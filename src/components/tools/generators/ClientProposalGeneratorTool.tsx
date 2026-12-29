"use client";

import { useState } from "react";
import { Handshake } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { buildProposal, proposalWarnings, type ProposalInput } from "@/lib/writers/proposal";
import { AreaRow, DraftPanel, ExampleButtons, TextRow, useToday } from "./writer-kit";

const EMPTY: Omit<ProposalInput, "dateStyle"> = {
	business: "",
	contact: "",
	client: "",
	project: "",
	problem: "",
	items: "",
	currency: "$",
	taxName: "",
	taxRate: "",
	deposit: "50",
	start: "",
	weeks: "",
	revisions: "2",
	excluded: "",
	validDays: "14",
	date: "",
};

const EXAMPLE: Partial<ProposalInput> = {
	business: "Lena Park Design",
	contact: "lena@example.com",
	client: "Corner Bakery",
	project: "Online ordering for Corner Bakery",
	problem: "Cake orders come in by phone and on paper, and about one a week goes missing.\nYou want customers to order and pay online, and the kitchen to see tomorrow's list by 6 pm.",
	items: "Page design for 5 screens | 1200\nOrdering form with card payment | 2400\nDaily order list for the kitchen | 600\nOne hour of staff training | 150",
	taxName: "Sales tax",
	taxRate: "8",
	deposit: "40",
	weeks: "4",
	excluded: "Product photography\nPayment company fees\nHosting after the first month",
};

export default function ClientProposalGeneratorTool() {
	const { today, dateStyle } = useToday();
	const [form, setForm] = useState(EMPTY);
	const set = (key: keyof typeof EMPTY) => (value: string) => setForm((c) => ({ ...c, [key]: value }));
	const input: ProposalInput = { ...form, date: form.date || today, dateStyle };
	const warnings = proposalWarnings(input);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Handshake className="h-4 w-4" aria-hidden="true" />} title="The job" />
						<ExampleButtons onExample={() => setForm((c) => ({ ...c, ...EXAMPLE }))} onClear={() => setForm(EMPTY)} />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="Client" value={form.client} onChange={set("client")} />
							<TextRow label="Project name" value={form.project} onChange={set("project")} />
							<TextRow label="Your name or business" value={form.business} onChange={set("business")} />
							<TextRow label="Your email or phone" value={form.contact} onChange={set("contact")} />
						</div>
						<AreaRow label="What the client told you" value={form.problem} onChange={set("problem")} hint="Their problem, then what they want to be different. Use their words." />
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Work and price" />
						<AreaRow label="Deliverables, one per line, with the price after |" value={form.items} onChange={set("items")} placeholder={"Homepage design | 800\nContact form | 150"} />
						{warnings.length > 0 ? (
							<ul role="alert" className="space-y-1 text-sm text-(--color-text-error)">
								{warnings.map((warning) => (
									<li key={warning}>{warning}</li>
								))}
							</ul>
						) : null}
						<div className="grid grid-cols-2 gap-4">
							<TextRow label="Currency" value={form.currency} onChange={set("currency")} />
							<TextRow label="Deposit (%)" value={form.deposit} onChange={set("deposit")} inputMode="decimal" />
							<TextRow label="Tax name (optional)" value={form.taxName} onChange={set("taxName")} placeholder="VAT, GST" />
							<TextRow label="Tax rate (%)" value={form.taxRate} onChange={set("taxRate")} inputMode="decimal" />
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Time and limits" />
						<div className="grid grid-cols-2 gap-4">
							<TextRow label="Start date" type="date" value={form.start} onChange={set("start")} />
							<TextRow label="Weeks of work" value={form.weeks} onChange={set("weeks")} inputMode="decimal" />
							<TextRow label="Rounds of changes" value={form.revisions} onChange={set("revisions")} inputMode="numeric" />
							<TextRow label="Offer open for (days)" value={form.validDays} onChange={set("validDays")} inputMode="numeric" />
						</div>
						<AreaRow label="Not included, one per line" value={form.excluded} onChange={set("excluded")} />
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<DraftPanel
						title="Your proposal"
						draft={buildProposal(input)}
						filename="proposal.txt"
						printable
						tall
						note="A signed proposal can be binding. For large jobs, add a contract that covers ownership of the work, cancellation and liability."
					/>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
