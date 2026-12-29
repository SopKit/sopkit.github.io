"use client";

import { useState } from "react";
import { BellRing } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { buildReminder, parseAmount, reminderFacts, reminderWarnings, STAGES, type ReminderChannel, type ReminderInput, type ReminderStage } from "@/lib/writers/payment-reminder";
import { addDays, longDate } from "@/lib/writers/draft";
import { ChoiceRow, DraftPanel, ExampleButtons, TextRow, useToday } from "./writer-kit";

type Form = Omit<ReminderInput, "today" | "dateStyle">;

const EMPTY: Form = {
	client: "",
	sender: "",
	invoice: "",
	work: "",
	amount: "",
	currency: "$",
	due: "",
	payLink: "",
	interest: "",
	nextStep: "",
	stage: "auto",
	channel: "email",
};

export default function PaymentReminderGeneratorTool() {
	const { today, dateStyle } = useToday();
	const [form, setForm] = useState<Form>(EMPTY);
	const set = <K extends keyof Form>(key: K) => (value: Form[K]) => setForm((c) => ({ ...c, [key]: value }));
	const input: ReminderInput = { ...form, today, dateStyle };
	const facts = reminderFacts(input);
	const stageName = STAGES.find((stage) => stage.value === facts.stage)?.label ?? "";
	const example = () =>
		setForm((c) => ({
			...c,
			client: "Omar",
			sender: "Lena Park",
			invoice: "INV-204",
			work: "the menu redesign",
			amount: "1450",
			currency: "$",
			due: addDays(today, -12),
			payLink: "pay.example.com/inv-204",
		}));

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="Where you will send it"
				tabs={[
					{ value: "email", label: "Email" },
					{ value: "chat", label: "WhatsApp or text" },
				]}
				value={form.channel}
				onChange={(value) => set("channel")(value as ReminderChannel)}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<BellRing className="h-4 w-4" aria-hidden="true" />} title="The invoice" />
						<ExampleButtons onExample={example} onClear={() => setForm(EMPTY)} />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="Client's first name" value={form.client} onChange={set("client")} />
							<TextRow label="Your name" value={form.sender} onChange={set("sender")} autoComplete="name" />
							<TextRow label="Invoice number" value={form.invoice} onChange={set("invoice")} />
							<TextRow label="Due date" type="date" value={form.due} onChange={set("due")} />
							<TextRow
								label="Amount"
								value={form.amount}
								onChange={set("amount")}
								inputMode="decimal"
								error={form.amount.trim() && parseAmount(form.amount) === null ? "Enter a number above zero." : undefined}
							/>
							<TextRow label="Currency" value={form.currency} onChange={set("currency")} />
						</div>
						<TextRow label="What it was for (optional)" value={form.work} onChange={set("work")} placeholder="the March photo shoot" />
						<TextRow label="Payment link or bank details (optional)" value={form.payLink} onChange={set("payLink")} />
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="How firm" />
						<ChoiceRow
							label="Reminder"
							value={form.stage}
							onChange={(value) => set("stage")(value as ReminderStage | "auto")}
							options={[{ value: "auto", label: "Choose from the due date" }, ...STAGES]}
							hint="If this is your first message about the invoice, pick First reminder however late it is."
						/>
						<TextRow label="Late interest, % a year (optional)" value={form.interest} onChange={set("interest")} inputMode="decimal" hint="Only if your contract or the law allows it. Shown from the third reminder on." />
						{facts.stage === "final" ? (
							<TextRow label="If it is not paid I will..." value={form.nextStep} onChange={set("nextStep")} placeholder="file a small claim" hint="Name only a step you are ready to take" />
						) : null}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<p role="status" className="text-sm">
						{facts.late === null || !form.due
							? "Add the due date to see how late it is."
							: `${facts.late > 0 ? `${facts.late} ${facts.late === 1 ? "day" : "days"} late` : facts.late === 0 ? "Due today" : `Due in ${-facts.late} ${facts.late === -1 ? "day" : "days"}`} (due ${longDate(form.due, dateStyle)}). Writing: ${stageName.toLowerCase()}.`}
					</p>
					<DraftPanel
						title={form.channel === "chat" ? "Your message" : "Your email"}
						draft={buildReminder(input)}
						filename="payment-reminder.txt"
						check={reminderWarnings}
						note="Check your bank account first. A reminder for a paid invoice costs more goodwill than a late payment."
					/>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
