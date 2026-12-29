"use client";

import { useState } from "react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { addDays } from "@/lib/writers/draft";
import { buildLeave, LEAVE_REASONS, leaveDates, RECIPIENT, type LeaveInput, type LeavePlace } from "@/lib/writers/leave";
import { AreaRow, CheckRow, ChoiceRow, DraftPanel, ExampleButtons, TextRow, useToday } from "./writer-kit";

type Form = Omit<LeaveInput, "dateStyle">;

const EMPTY: Form = {
	place: "office",
	byParent: false,
	name: "",
	child: "",
	role: "",
	institution: "",
	recipient: "",
	from: "",
	to: "",
	reason: "sick",
	ownReason: "",
	cover: "",
	contact: "",
	letterDate: "",
	format: "letter",
};

const EXAMPLES: Record<LeavePlace, Partial<Form>> = {
	office: { name: "Asha Rao", role: "Accounts Executive", institution: "Marlow Foods, Pune", recipient: "Ms Iyer", cover: "Ravi", contact: "98200 00000" },
	school: { name: "Asha Rao", child: "Rohan Rao", role: "Class 6, Section B", institution: "St Mary's School, Pune", recipient: "", byParent: true, contact: "98200 00000" },
	college: { name: "Rohan Rao", role: "B.Com second year, roll number 41", institution: "City College, Pune", recipient: "" },
};

const TEXT = {
	office: { role: "Your job title", roleHint: "Add the department if the company is large", institution: "Company" },
	school: { role: "Class and section", roleHint: "For example Class 6, Section B", institution: "School and place" },
	college: { role: "Course, year and roll number", roleHint: "For example B.Com second year, roll number 41", institution: "College and place" },
};

export default function LeaveLetterGenerator() {
	const { today, dateStyle } = useToday();
	const [form, setForm] = useState<Form>(EMPTY);
	const set = <K extends keyof Form>(key: K) => (value: Form[K]) => setForm((current) => ({ ...current, [key]: value }));

	const tomorrow = today ? addDays(today, 1) : "";
	const input: LeaveInput = { ...form, letterDate: form.letterDate || today, from: form.from || tomorrow, to: form.to || form.from || tomorrow, dateStyle };
	const dates = leaveDates(input);
	const text = TEXT[form.place];
	const byParent = form.place === "school" && form.byParent;

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="Who the application is for"
				tabs={[
					{ value: "office", label: "Office" },
					{ value: "school", label: "School" },
					{ value: "college", label: "College" },
				]}
				value={form.place}
				onChange={(value) => set("place")(value as LeavePlace)}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Dates and reason" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="First day of leave" type="date" value={input.from} onChange={set("from")} />
							<TextRow label="Last day of leave" type="date" value={input.to} onChange={set("to")} error={dates.problem || undefined} />
							<ChoiceRow label="Reason" value={form.reason} onChange={set("reason")} options={LEAVE_REASONS} />
							<TextRow label="Date of the application" type="date" value={input.letterDate} onChange={set("letterDate")} />
						</div>
						{form.reason === "own" && <AreaRow label="Reason, as it should follow the word because" value={form.ownReason} onChange={set("ownReason")} placeholder="I have a visa interview in Mumbai" />}
						{dates.days > 0 && (
							<p role="status" className="text-sm text-(--color-text-primary)">
								{dates.days} calendar {dates.days === 1 ? "day" : "days"}, counting the first and the last day{dates.days > 5 ? ", weekends and holidays included" : ""}.{dates.isPast ? " The dates are over, so the letter explains an absence instead of asking in advance." : ""}
							</p>
						)}
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Names" subtitle="Anything left empty shows in square brackets in the letter." />
						<ExampleButtons onExample={() => setForm((c) => ({ ...c, ...EXAMPLES[c.place] }))} onClear={() => setForm((c) => ({ ...EMPTY, place: c.place }))} />
						{form.place === "school" && <CheckRow label="A parent is writing for the child" checked={form.byParent} onChange={set("byParent")} />}
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label={byParent ? "Parent's name" : "Your name"} value={form.name} onChange={set("name")} autoComplete="name" />
							{byParent && <TextRow label="Child's name" value={form.child} onChange={set("child")} />}
							<TextRow label={text.role} value={form.role} onChange={set("role")} hint={text.roleHint} />
							<TextRow label="Addressed to" value={form.recipient} onChange={set("recipient")} placeholder={RECIPIENT[form.place]} hint="A post such as The Principal, or a name such as Ms Iyer" />
							<TextRow label={text.institution} value={form.institution} onChange={set("institution")} />
							{form.place === "office" && <TextRow label="Who covers your work (optional)" value={form.cover} onChange={set("cover")} />}
							<TextRow label="Phone or email during leave (optional)" value={form.contact} onChange={set("contact")} />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ChoiceRow
						label="Send it as"
						value={form.format}
						onChange={set("format")}
						options={[
							{ value: "letter", label: "Letter on paper" },
							{ value: "email", label: "Email with a subject line" },
						]}
					/>
					<DraftPanel title="Your application" draft={buildLeave(input)} filename="leave-application.txt" printable tall note="You can type in the box to change any sentence before you copy or print it." />
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
