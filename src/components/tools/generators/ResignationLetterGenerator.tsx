"use client";

import { useState } from "react";
import { Briefcase } from "lucide-react";
import {
	ToolShell,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
	ToolModeTabs,
} from "@/components/tools/shared/design-system";
import { buildResignation, resignationDates, type NoticeUnit, type ResignationInput, type ResignationKind, type ResignationReason } from "@/lib/writers/resignation";
import { longDate } from "@/lib/writers/draft";
import { AreaRow, ChoiceRow, DraftPanel, ExampleButtons, TextRow, useToday } from "./writer-kit";

type Form = Omit<ResignationInput, "dateStyle">;

const EMPTY: Form = {
	name: "",
	title: "",
	company: "",
	manager: "",
	kind: "notice",
	noticeCount: "30",
	noticeUnit: "days",
	letterDate: "",
	lastDay: "",
	reason: "none",
	ownReason: "",
	thanks: "",
	handover: "",
	contact: "",
	format: "email",
};

const EXAMPLE: Partial<Form> = {
	name: "Asha Rao",
	title: "Senior Accountant",
	company: "Marlow Foods",
	manager: "Priya",
	reason: "job",
	thanks: "backing my move from payroll into reporting last year",
	handover: "the month-end close checklist",
	contact: "asha.rao@example.com",
};

const REASONS: { value: ResignationReason; label: string }[] = [
	{ value: "none", label: "Do not mention a reason" },
	{ value: "job", label: "New job" },
	{ value: "study", label: "Going back to study" },
	{ value: "family", label: "Family reasons" },
	{ value: "move", label: "Moving away" },
	{ value: "own", label: "In my own words" },
];

const UNITS: { value: NoticeUnit; label: string }[] = [
	{ value: "days", label: "days" },
	{ value: "weeks", label: "weeks" },
	{ value: "months", label: "months" },
];

export default function ResignationLetterGenerator() {
	const { today, dateStyle } = useToday();
	const [form, setForm] = useState<Form>(EMPTY);
	const set = <K extends keyof Form>(key: K) => (value: Form[K]) => setForm((current) => ({ ...current, [key]: value }));

	const input: ResignationInput = { ...form, letterDate: form.letterDate || today, dateStyle };
	const dates = resignationDates(input);
	const noticeBad = form.noticeCount.trim() !== "" && !(Number.parseFloat(form.noticeCount) > 0);

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="How you are leaving"
				tabs={[
					{ value: "notice", label: "Full notice" },
					{ value: "early", label: "Leave early" },
					{ value: "immediate", label: "Today" },
				]}
				value={form.kind}
				onChange={(value) => set("kind")(value as ResignationKind)}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Briefcase className="h-4 w-4" aria-hidden="true" />} title="Your details" />
						<ExampleButtons onExample={() => setForm((c) => ({ ...c, ...EXAMPLE }))} onClear={() => setForm(EMPTY)} />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="Your name" value={form.name} onChange={set("name")} autoComplete="name" />
							<TextRow label="Your job title" value={form.title} onChange={set("title")} />
							<TextRow label="Company" value={form.company} onChange={set("company")} autoComplete="organization" />
							<TextRow label="Manager's name" value={form.manager} onChange={set("manager")} hint="As you would greet them" />
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Notice and dates" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow
								label="Notice period in your contract"
								value={form.noticeCount}
								onChange={set("noticeCount")}
								inputMode="numeric"
								error={noticeBad ? "Enter a number above zero, or leave it empty." : undefined}
							/>
							<ChoiceRow label="Counted in" value={form.noticeUnit} onChange={set("noticeUnit")} options={UNITS} />
							<TextRow label="Date of the letter" type="date" value={input.letterDate} onChange={set("letterDate")} />
							{form.kind !== "immediate" ? (
								<TextRow
									label="Last working day"
									type="date"
									value={form.lastDay || (form.kind === "early" ? "" : dates.contractEnd)}
									onChange={set("lastDay")}
									error={dates.beforeLetter ? "This is before the date of the letter." : undefined}
								/>
							) : null}
						</div>
						{form.kind === "early" && form.lastDay && dates.contractEnd && dates.shortBy <= 0 ? (
							<p role="status" className="text-sm">
								Your notice ends on {longDate(dates.contractEnd, dateStyle)}, so this date is not early. Choose Full notice instead.
							</p>
						) : null}
						{form.kind === "notice" && dates.shortBy > 0 ? (
							<p role="alert" className="text-sm text-(--color-text-error)">
								That is {dates.shortBy} {dates.shortBy === 1 ? "day" : "days"} short of your notice, which runs to{" "}
								{longDate(dates.contractEnd, dateStyle)}. Pick a later date, or choose Leave early so the letter asks for it.
							</p>
						) : null}
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Optional lines" subtitle="Leave any of these empty and the letter reads normally without it." />
						<ChoiceRow label="Reason for leaving" value={form.reason} onChange={set("reason")} options={REASONS} />
						{form.reason === "own" ? (
							<AreaRow label="Your reason, as a full sentence" value={form.ownReason} onChange={set("ownReason")} />
						) : null}
						<TextRow label="Thank you for..." value={form.thanks} onChange={set("thanks")} placeholder="something your manager will recognise" />
						<TextRow label="First thing to hand over" value={form.handover} onChange={set("handover")} placeholder="the March client audit" />
						<TextRow label="Email or phone after you leave" value={form.contact} onChange={set("contact")} />
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ChoiceRow
						label="Send it as"
						value={form.format}
						onChange={set("format")}
						options={[
							{ value: "email", label: "Email with a subject line" },
							{ value: "letter", label: "Printed letter" },
						]}
					/>
					<DraftPanel
						title="Your resignation"
						draft={buildResignation(input)}
						filename="resignation-letter.txt"
						printable
						tall
						note="Check the notice clause in your contract first. The date assumes notice starts the day after the letter."
					/>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
