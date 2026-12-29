"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { AdviceList, CodeOutput, SwitchRow } from "@/components/tools/seo/HeadTagOutput";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { buildFaqSchema, faqAdvice, type FaqPair, parseFaqText } from "@/lib/seo-tools/head-tags";

interface Row extends FaqPair {
	id: number;
}

const SAMPLE: Row[] = [
	{ id: 1, question: "Do you deliver on Sundays?", answer: "Yes, between 10 am and 2 pm. Order before 6 pm on Saturday." },
	{ id: 2, question: "Can I return an opened packet?", answer: "No. Unopened packets can be returned within 14 days." },
];

export default function FaqSchemaGenerator() {
	const [rows, setRows] = useState(SAMPLE);
	const [mode, setMode] = useState("fields");
	const [pasted, setPasted] = useState("");
	const [pasteError, setPasteError] = useState("");
	const [withScriptTag, setWithScriptTag] = useState(true);
	const complete = rows.filter((row) => row.question.trim() && row.answer.trim()).length;

	const change = (id: number, key: keyof FaqPair, value: string) => setRows((previous) => previous.map((row) => (row.id === id ? { ...row, [key]: value } : row)));
	const nextId = (list: Row[]) => list.reduce((highest, row) => Math.max(highest, row.id), 0) + 1;

	const readPasted = () => {
		const pairs = parseFaqText(pasted);
		if (!pairs.some((pair) => pair.question && pair.answer)) {
			setPasteError("No question with an answer was found. Put each question on its own line, its answer below it, and a blank line between pairs.");
			return;
		}
		setPasteError("");
		setRows(pairs.map((pair, index) => ({ ...pair, id: index + 1 })));
		setMode("fields");
	};

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle title="No FAQ drop-downs in Google now" subtitle="Google stopped showing FAQ rich results on 7 May 2026. This markup is still valid schema.org data that other software can read, but it will not change how your page looks in Google Search." />
			</ToolPanel>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolModeTabs
							ariaLabel="How to enter questions"
							value={mode}
							onChange={setMode}
							tabs={[
								{ value: "fields", label: "One by one" },
								{ value: "paste", label: "Paste a list" },
							]}
						/>
						{mode === "fields" ? (
							<>
								{rows.map((row, index) => (
									<fieldset key={row.id} className="space-y-3 border-t border-(--color-border) pt-4 first:border-t-0">
										<legend className="sr-only">Question {index + 1}</legend>
										<ToolField label={`Question ${index + 1}`} value={row.question} onChange={(event) => change(row.id, "question", event.target.value)} />
										<ToolField label={`Answer ${index + 1}`}>
											<Textarea rows={3} value={row.answer} onChange={(event) => change(row.id, "answer", event.target.value)} />
										</ToolField>
										<Button type="button" variant="ghost" size="sm" onClick={() => setRows((previous) => previous.filter((item) => item.id !== row.id))}>
											<Trash2 aria-hidden="true" className="h-4 w-4" /> Remove question {index + 1}
										</Button>
									</fieldset>
								))}
								<div className="flex flex-wrap gap-3">
									<Button type="button" onClick={() => setRows((previous) => [...previous, { id: nextId(previous), question: "", answer: "" }])}>
										<Plus aria-hidden="true" className="h-4 w-4" /> Add a question
									</Button>
									<Button type="button" variant="outline" onClick={() => setRows([{ id: nextId(rows), question: "", answer: "" }])}>
										Clear all
									</Button>
								</div>
							</>
						) : (
							<>
								<ToolField label="Questions and answers" error={pasteError || undefined} hint="Question on one line, answer below it, blank line before the next. Lines that start with Q: and A: work too.">
									<Textarea rows={10} value={pasted} placeholder={"Do you ship abroad?\nYes, to 40 countries.\n\nHow long does it take?\nSeven to ten days."} onChange={(event) => setPasted(event.target.value)} />
								</ToolField>
								<Button type="button" onClick={readPasted} disabled={!pasted.trim()}>
									Read the list
								</Button>
							</>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<CodeOutput title="FAQPage code" subtitle={`${complete} complete ${complete === 1 ? "question" : "questions"}`} code={complete ? buildFaqSchema(rows, withScriptTag) : ""} empty="Add a question with an answer to see the code." copyLabel="Copy code" />
						<SwitchRow id="faq-script" label="Include the <script> tag" checked={withScriptTag} onChange={setWithScriptTag} />
						<AdviceList advice={faqAdvice(rows)} />
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
