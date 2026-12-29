"use client";

import { useState } from "react";
import { MessageSquare } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import {
	buildInternshipMessage,
	checkInternshipMessage,
	LINKEDIN_NOTE_LIMIT,
	type InternshipFormat,
	type InternshipInput,
} from "@/lib/writers/job-messages";
import { DraftPanel, ExampleButtons, TextRow } from "./writer-kit";

const EMPTY: InternshipInput = { name: "", study: "", recipient: "", company: "", area: "", noticed: "", project: "", link: "", when: "" };

const EXAMPLE: InternshipInput = {
	name: "Neha Verma",
	study: "a third-year CS student at NIT Patna",
	recipient: "Arjun",
	company: "Transitly",
	area: "Android",
	noticed: "your post on showing bus arrivals offline solved a problem I hit in my own app",
	project: "built an Android bus tracker used by my hostel",
	link: "github.com/example/bus-tracker",
	when: "this summer",
};

export default function InternshipMessageBuilder() {
	const [format, setFormat] = useState<InternshipFormat>("email");
	const [form, setForm] = useState<InternshipInput>(EMPTY);
	const set = (key: keyof InternshipInput) => (value: string) => setForm((c) => ({ ...c, [key]: value }));

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="Kind of message"
				tabs={[
					{ value: "email", label: "Email or DM" },
					{ value: "note", label: "LinkedIn note" },
					{ value: "followup", label: "Follow-up" },
				]}
				value={format}
				onChange={(value) => setFormat(value as InternshipFormat)}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<MessageSquare className="h-4 w-4" aria-hidden="true" />} title="Who you are writing to" />
						<ExampleButtons onExample={() => setForm(EXAMPLE)} onClear={() => setForm(EMPTY)} />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="Their first name" value={form.recipient} onChange={set("recipient")} />
							<TextRow label="Company" value={form.company} onChange={set("company")} />
						</div>
						<TextRow
							label="I am writing to you because..."
							value={form.noticed}
							onChange={set("noticed")}
							placeholder="your talk on offline maps answered a question I had"
							hint="Used in the email only"
						/>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="About you" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="Your name" value={form.name} onChange={set("name")} autoComplete="name" />
							<TextRow label="What you study" value={form.study} onChange={set("study")} placeholder="a second-year design student" />
							<TextRow label="Kind of internship" value={form.area} onChange={set("area")} placeholder="marketing" />
							<TextRow label="When" value={form.when} onChange={set("when")} placeholder="from May to July" />
						</div>
						<TextRow label="I..." value={form.project} onChange={set("project")} placeholder="redesigned my college fest site" hint="One thing you made or did, starting with a verb" />
						<TextRow label="Link to it (optional)" value={form.link} onChange={set("link")} />
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<DraftPanel
						key={format}
						title={format === "note" ? "Invitation note" : format === "followup" ? "Follow-up after a week" : "First message"}
						draft={buildInternshipMessage(format, form)}
						filename="internship-message.txt"
						check={checkInternshipMessage}
						limit={format === "note" ? { max: LINKEDIN_NOTE_LIMIT, what: "a LinkedIn note on a free account" } : undefined}
						note={
							format === "note"
								? "LinkedIn allows 200 characters in a note on a free account and 300 on Premium. This version drops the CV line, then your course, when space runs out."
								: "For a LinkedIn or Instagram message, delete the subject line."
						}
					/>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
