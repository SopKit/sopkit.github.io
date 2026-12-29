"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { buildCoverLetter, checkCoverLetter, type CoverLetterInput } from "@/lib/writers/job-messages";
import { AreaRow, DraftPanel, ExampleButtons, TextRow } from "./writer-kit";

const EMPTY: CoverLetterInput = {
	name: "",
	role: "",
	company: "",
	contact: "",
	source: "",
	now: "",
	points: [
		{ need: "", proof: "" },
		{ need: "", proof: "" },
		{ need: "", proof: "" },
	],
	why: "",
	start: "",
	reach: "",
};

const EXAMPLE: CoverLetterInput = {
	name: "Daniel Okafor",
	role: "Data Analyst",
	company: "Northwind Retail",
	contact: "",
	source: "your careers page",
	now: "reporting analyst at a 40-shop bakery chain",
	points: [
		{ need: "SQL and dashboard work", proof: "I rebuilt our weekly sales report in SQL and Power BI, and it now takes 20 minutes instead of most of Monday." },
		{ need: "someone who can explain numbers to store managers", proof: "I ran the monthly call where shop managers went through their own waste figures, and wrote the one-page guide they still use." },
		{ need: "", proof: "" },
	],
	why: "you publish your stock-out data, and I would like to work on that problem with a bigger range",
	start: "after one month's notice",
	reach: "daniel.okafor@example.com",
};

export default function CoverLetterBuilder() {
	const [form, setForm] = useState<CoverLetterInput>(EMPTY);
	const set = (key: Exclude<keyof CoverLetterInput, "points">) => (value: string) => setForm((c) => ({ ...c, [key]: value }));
	const setPoint = (index: number, key: "need" | "proof") => (value: string) =>
		setForm((c) => ({ ...c, points: c.points.map((p, i) => (i === index ? { ...p, [key]: value } : p)) }));

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<FileText className="h-4 w-4" aria-hidden="true" />} title="The job" />
						<ExampleButtons onExample={() => setForm(EXAMPLE)} onClear={() => setForm(EMPTY)} />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="Job title" value={form.role} onChange={set("role")} />
							<TextRow label="Company" value={form.company} onChange={set("company")} />
							<TextRow label="Hiring manager (optional)" value={form.contact} onChange={set("contact")} placeholder="Ms Shah" />
							<TextRow label="Where you saw it (optional)" value={form.source} onChange={set("source")} placeholder="LinkedIn" />
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle
							title="What they ask for, what you did"
							subtitle="Copy a requirement from the advert, then write what you did that proves it. Two pairs are enough."
						/>
						{form.points.map((point, index) => (
							<fieldset key={index} className="space-y-3 border-t border-(--color-border) pt-4 first-of-type:border-t-0 first-of-type:pt-0">
								<legend className="sr-only">Pair {index + 1}</legend>
								<TextRow
									label={`The advert asks for (${index + 1})`}
									value={point.need}
									onChange={setPoint(index, "need")}
									placeholder={index === 0 ? "SQL and dashboard work" : undefined}
								/>
								<AreaRow label={`What you did (${index + 1})`} value={point.proof} onChange={setPoint(index, "proof")} />
							</fieldset>
						))}
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="You" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="Your name" value={form.name} onChange={set("name")} autoComplete="name" />
							<TextRow label="Email or phone" value={form.reach} onChange={set("reach")} />
						</div>
						<TextRow label="I am..." value={form.now} onChange={set("now")} placeholder="data analyst with three years in retail" />
						<AreaRow label="I want this company because..." value={form.why} onChange={set("why")} hint="Name something only this company does. Leave it empty if you have nothing specific." />
						<TextRow label="I can start..." value={form.start} onChange={set("start")} placeholder="in March" />
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<DraftPanel
						title="Your cover letter"
						draft={buildCoverLetter(form)}
						filename="cover-letter.txt"
						printable
						tall
						check={checkCoverLetter}
						note="Read it aloud once before you send it, and change any sentence you would not say."
					/>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
