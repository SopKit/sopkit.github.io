"use client";

import { useMemo, useState } from "react";
import { CopyButton, ErrorNote, PRE_CLASS, ResultHeader, SaveButton, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { type CleanOptions, cleanOutput, extractJson } from "@/lib/ai/llm-output";

const SAMPLE = `Sure! Here is the order you asked for:

\`\`\`json
{
  "customer": "Asha Rao",
  "items": ["mug", "bowl",],
  "paid": True
}
\`\`\`

*   “Ships on Friday” — by courier
•   Returns open for 14 days

Let me know if you need anything else!`;

const OPTIONS: { key: keyof CleanOptions; label: string; hint: string }[] = [
	{ key: "chatLines", label: "Remove chat phrases", hint: '"Sure! Here is…" at the start and "Let me know if…" at the end.' },
	{ key: "fences", label: "Remove code fences", hint: "The ``` lines go, the code stays." },
	{ key: "characters", label: "Remove invisible characters", hint: "Zero-width spaces and soft hyphens go, special spaces become ordinary." },
	{ key: "quotes", label: "Straighten quotes", hint: "Curly quotes become \" and '." },
	{ key: "dashes", label: "Replace em dashes", hint: "An em dash becomes a hyphen with spaces." },
	{ key: "bullets", label: "Same mark for every bullet", hint: "*, • and ▪ become -." },
	{ key: "blankLines", label: "Shorten blank lines", hint: "Never more than one in a row." },
	{ key: "markdown", label: "Remove Markdown marks", hint: "Headings, bold, links and tables become plain text." },
];

export default function LlmOutputCleaner() {
	const [mode, setMode] = useState<"text" | "json">("text");
	const [input, setInput] = useState(SAMPLE);
	const [options, setOptions] = useState<CleanOptions>({ chatLines: true, fences: true, characters: true, quotes: true, dashes: false, bullets: true, blankLines: true, markdown: false });

	const result = useMemo(() => {
		if (!input.trim()) return { text: "", status: "", error: "" };
		try {
			if (mode === "json") {
				const { json, repaired, found } = extractJson(input);
				return { text: json, status: `${repaired ? "Valid after a repair. Compare it with the original." : "Valid JSON, unchanged but for the indenting."}${found > 1 ? ` The longest of ${found} JSON parts is shown.` : ""}`, error: "" };
			}
			const { text, changes } = cleanOutput(input, options);
			return { text, status: changes.length ? `${changes.join(", ")}.` : "Nothing to clean with these settings.", error: "" };
		} catch (error) {
			return { text: "", status: "", error: (error as Error).message };
		}
	}, [input, mode, options]);

	return (
		<ToolShell>
			<ToolModeTabs
				tabs={[
					{ value: "text", label: "Clean the text" },
					{ value: "json", label: "Get the JSON" },
				]}
				value={mode}
				onChange={(value) => setMode(value as "text" | "json")}
				ariaLabel="What you need"
			/>
			<ToolPanel>
				<ToolField label="Answer from the chatbot">
					<Textarea rows={12} className="font-mono text-sm" value={input} onChange={(event) => setInput(event.target.value)} />
				</ToolField>
				<div className="mt-3 flex flex-wrap gap-2">
					<Button variant="outline" size="sm" onClick={() => setInput("")}>
						Clear
					</Button>
					<Button variant="ghost" size="sm" onClick={() => setInput(SAMPLE)}>
						Show the example
					</Button>
				</div>
			</ToolPanel>

			{result.error ? (
				<ErrorNote>{result.error}</ErrorNote>
			) : (
				<ToolPanel>
					<ResultHeader title={mode === "json" ? "JSON" : "Clean text"}>
						<CopyButton text={result.text} label="Copy" />
						<SaveButton content={result.text} name={mode === "json" ? "data.json" : "answer.txt"} type={mode === "json" ? "application/json" : undefined} disabled={!result.text} />
					</ResultHeader>
					<pre className={`mt-3 max-h-[32rem] ${PRE_CLASS}`} tabIndex={0} aria-label="Result">
						{result.text || "The result appears here."}
					</pre>
					<p className="mt-2 text-sm text-(--color-text-secondary)" role="status">
						{result.status}
					</p>
				</ToolPanel>
			)}

			{mode === "text" && (
				<ToolPanel>
					<ToolSectionTitle>What to clean</ToolSectionTitle>
					<div className="space-y-4">
						{OPTIONS.map(({ key, label, hint }) => (
							<SwitchRow key={key} id={`clean-${key}`} label={label} hint={hint} checked={options[key]} onChange={(checked) => setOptions({ ...options, [key]: checked })} />
						))}
					</div>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
