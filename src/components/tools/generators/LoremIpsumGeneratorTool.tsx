"use client";

import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { OptionSelect, OptionSwitch, TextResultPanel, formatCount } from "@/components/tools/text/TextWorkbench";
import { Button } from "@/components/ui/button";
import { LOREM_LIMITS, generateLorem, type LoremUnit } from "@/lib/text/lorem-ipsum";

const UNITS: readonly { value: LoremUnit; label: string }[] = [
	{ value: "paragraphs", label: "Paragraphs" },
	{ value: "sentences", label: "Sentences" },
	{ value: "words", label: "Words" },
	{ value: "characters", label: "Characters" },
];
const DEFAULTS: Record<LoremUnit, string> = { paragraphs: "3", sentences: "5", words: "100", characters: "500" };

export default function LoremIpsumGeneratorTool() {
	const [unit, setUnit] = useState<LoremUnit>("paragraphs");
	const [amounts, setAmounts] = useState(DEFAULTS);
	const [classicStart, setClassicStart] = useState(true);
	const [html, setHtml] = useState(false);
	// A fixed first seed keeps the server and browser render identical.
	const [seed, setSeed] = useState(1);

	const limit = LOREM_LIMITS[unit];
	const count = Number(amounts[unit]);
	const valid = Number.isInteger(count) && count >= 1 && count <= limit;
	const text = useMemo(
		() => (valid ? generateLorem({ unit, count, classicStart, html, seed }) : ""),
		[valid, unit, count, classicStart, html, seed],
	);
	const visible = html ? text.replace(/<\/?p>/g, "") : text;
	const words = visible.split(/\s+/).filter(Boolean).length;

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle title="How much text" />
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
					<OptionSelect label="Count in" value={unit} onChange={setUnit} options={UNITS} />
					<ToolField
						label={`Number of ${unit}`}
						type="number"
						min={1}
						max={limit}
						step={1}
						inputMode="numeric"
						value={amounts[unit]}
						onChange={(event) => setAmounts((current) => ({ ...current, [unit]: event.target.value }))}
						error={valid ? undefined : `Enter a whole number from 1 to ${limit.toLocaleString("en-US")}.`}
					/>
					<OptionSwitch label="Start with “Lorem ipsum dolor sit amet”" checked={classicStart} onChange={setClassicStart} />
					<OptionSwitch label="Add HTML <p> tags" checked={html} onChange={setHtml} />
				</div>
				<Button type="button" variant="outline" onClick={() => setSeed((value) => value + 1)} disabled={!valid}>
					<RefreshCw className="h-4 w-4" aria-hidden="true" /> New text
				</Button>
			</ToolPanel>
			<TextResultPanel
				title="Placeholder text"
				label="Placeholder text"
				fileName={html ? "lorem-ipsum.html" : "lorem-ipsum.txt"}
				value={text}
				summary={text ? `${formatCount(words, "word")}, ${formatCount(visible.length, "character")}` : "Enter an amount above."}
			/>
		</ToolShell>
	);
}
