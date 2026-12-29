"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ToolShell } from "@/components/tools/shared/design-system";
import { dedupeLines, type DedupeShow } from "@/lib/text/line-tools";
import { OptionSelect, OptionSwitch, TextInputPanel, TextResultPanel, formatCount } from "./TextWorkbench";

const SAMPLE = "asha@example.com\nlin@example.com\nasha@example.com\nAsha@example.com\nravi@example.com \nlin@example.com\nravi@example.com";

const SHOW_OPTIONS: readonly { value: DedupeShow; label: string }[] = [
	{ value: "unique", label: "One copy of every line" },
	{ value: "single", label: "Only lines that appear once" },
	{ value: "repeated", label: "Only lines that repeat" },
];

export default function RemoveDuplicatesTool() {
	const [text, setText] = useState(SAMPLE);
	const [show, setShow] = useState<DedupeShow>("unique");
	const [caseSensitive, setCaseSensitive] = useState(true);
	const [trim, setTrim] = useState(true);
	const [removeBlank, setRemoveBlank] = useState(false);

	const pasted = useDeferredValue(text);
	const result = useMemo(
		() => dedupeLines(pasted, { caseSensitive, trim, removeBlank, show }),
		[pasted, caseSensitive, trim, removeBlank, show],
	);

	return (
		<ToolShell>
			<TextInputPanel
				title="Your list"
				label="Text with duplicate lines"
				placeholder="Paste one item per line"
				value={text}
				onChange={setText}
				sample={SAMPLE}
				summary={`${formatCount(result.total, "line")}${result.blank ? `, ${formatCount(result.blank, "blank line")}` : ""}`}
			>
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
					<OptionSelect label="Show" value={show} onChange={setShow} options={SHOW_OPTIONS} />
					<OptionSwitch label="Case sensitive" checked={caseSensitive} onChange={setCaseSensitive} />
					<OptionSwitch label="Trim spaces at both ends" checked={trim} onChange={setTrim} />
					<OptionSwitch label="Remove blank lines" checked={removeBlank} onChange={setRemoveBlank} />
				</div>
			</TextInputPanel>
			<TextResultPanel
				title="Result"
				label="Result without duplicate lines"
				fileName="unique-lines.txt"
				value={result.lines.join("\n")}
				placeholder={result.total ? "No line matches this choice." : ""}
				summary={
					result.total
						? `${formatCount(result.extraCopies, "duplicate")} found, ${formatCount(result.distinct, "different line")}, ${formatCount(result.lines.length, "line")} in the result`
						: "Paste a list above to see the result."
				}
			/>
		</ToolShell>
	);
}
