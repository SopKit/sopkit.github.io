"use client";

import { useMemo, useState } from "react";
import { CopyButton, ErrorNote, ResultHeader, SaveButton, SelectField, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Between = "newline" | "space" | "comma" | "none" | "own";
const BETWEEN: Record<Exclude<Between, "own">, string> = { newline: "\n", space: " ", comma: ", ", none: "" };
const MAX_TIMES = 100_000;
const MAX_LENGTH = 10_000_000;
/** A longer text makes the box slow, so only the start is shown. */
const SHOWN = 100_000;

export default function TextRepeaterTool() {
	const [text, setText] = useState("Good morning!");
	const [times, setTimes] = useState("10");
	const [between, setBetween] = useState<Between>("newline");
	const [own, setOwn] = useState(" - ");
	const [numbered, setNumbered] = useState(false);

	const { result, error } = useMemo(() => {
		const count = Number(times);
		if (!times.trim() || !Number.isInteger(count) || count < 1 || count > MAX_TIMES) return { result: "", error: `Enter a whole number from 1 to ${MAX_TIMES.toLocaleString("en-US")}.` };
		if (!text) return { result: "", error: "" };
		const joint = between === "own" ? own.replace(/\\n/g, "\n").replace(/\\t/g, "\t") : BETWEEN[between];
		if ((text.length + joint.length + (numbered ? 6 : 0)) * count > MAX_LENGTH) return { result: "", error: "The result would be longer than 10 million characters. Use fewer repeats or a shorter text." };
		return { result: Array.from({ length: count }, (_, i) => (numbered ? `${i + 1}. ${text}` : text)).join(joint), error: "" };
	}, [text, times, between, own, numbered]);
	const long = result.length > SHOWN;

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="Text to repeat" fieldId="repeat-text">
					<Textarea id="repeat-text" value={text} onChange={(event) => setText(event.target.value)} className="min-h-24" placeholder="A word, an emoji, a sentence or several lines" />
				</ToolField>
				<div className="grid gap-4 sm:grid-cols-2">
					<ToolField label="How many times" fieldId="repeat-times" hint="Up to 100,000">
						<Input id="repeat-times" type="number" inputMode="numeric" min={1} max={MAX_TIMES} value={times} onChange={(event) => setTimes(event.target.value)} />
					</ToolField>
					<SelectField label="Between the repeats" value={between} onChange={setBetween} options={[{ value: "newline", label: "New line" }, { value: "space", label: "Space" }, { value: "comma", label: "Comma and space" }, { value: "none", label: "Nothing" }, { value: "own", label: "Your own text" }]} />
					{between === "own" && (
						<ToolField label="Your own text" fieldId="repeat-own" hint="\n makes a new line, \t a tab">
							<Input id="repeat-own" value={own} onChange={(event) => setOwn(event.target.value)} autoComplete="off" />
						</ToolField>
					)}
					<SwitchRow id="repeat-numbers" label="Number the repeats" hint="1. Good morning! 2. Good morning!" checked={numbered} onChange={setNumbered} />
				</div>
			</ToolPanel>
			<ToolPanel>
				<ResultHeader title="Repeated text">
					<CopyButton text={result} label="Copy text" variant="default" />
					<SaveButton content={result} name="repeated-text.txt" label="Download .txt" disabled={!result} />
				</ResultHeader>
				{error ? <ErrorNote>{error}</ErrorNote> : <Textarea readOnly aria-label="Repeated text" value={long ? result.slice(0, SHOWN) : result} spellCheck={false} className="min-h-52 bg-(--color-background-muted)" placeholder="The result appears here" />}
				{result && (
					<p className="text-sm text-(--color-text-secondary)">
						{result.length.toLocaleString("en-US")} characters.{long && ` The first ${SHOWN.toLocaleString("en-US")} are shown. Copy and download include everything.`}
					</p>
				)}
			</ToolPanel>
		</ToolShell>
	);
}
