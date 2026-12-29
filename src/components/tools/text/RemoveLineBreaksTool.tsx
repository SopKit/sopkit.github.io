"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ToolModeTabs, ToolShell } from "@/components/tools/shared/design-system";
import { joinLines } from "@/lib/text/line-tools";
import { OptionSelect, OptionSwitch, TextInputPanel, TextResultPanel, formatCount } from "./TextWorkbench";

const SAMPLE = `The library opens at nine on week-
days and closes at six. Members may
borrow up to eight books.

Late returns cost ten rupees a day
for each book.`;

export default function RemoveLineBreaksTool() {
	const [text, setText] = useState(SAMPLE);
	const [mode, setMode] = useState("paragraphs");
	const [joiner, setJoiner] = useState<"space" | "nothing">("space");
	const [mendHyphens, setMendHyphens] = useState(true);

	const pasted = useDeferredValue(text);
	const result = useMemo(
		() => joinLines(pasted, { keepParagraphs: mode === "paragraphs", joiner: joiner === "space" ? " " : "", mendHyphens }),
		[pasted, mode, joiner, mendHyphens],
	);

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="Which line breaks to remove"
				value={mode}
				onChange={setMode}
				tabs={[
					{ value: "paragraphs", label: "Keep paragraphs" },
					{ value: "all", label: "Remove every break" },
				]}
			/>
			<TextInputPanel
				title="Text with line breaks"
				label="Text with line breaks"
				placeholder="Paste text copied from a PDF, an email or a web page"
				value={text}
				onChange={setText}
				sample={SAMPLE}
			>
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
					<OptionSelect
						label="Replace each break with"
						value={joiner}
						onChange={setJoiner}
						options={[
							{ value: "space", label: "A space" },
							{ value: "nothing", label: "Nothing (Chinese, Japanese, codes)" },
						]}
					/>
					<OptionSwitch label="Rejoin words split by a hyphen" checked={mendHyphens} onChange={setMendHyphens} />
				</div>
			</TextInputPanel>
			<TextResultPanel
				title="Result"
				label="Text without line breaks"
				fileName="no-line-breaks.txt"
				value={result.text}
				summary={
					result.text
						? `${formatCount(result.removed, "line break")} removed, ${formatCount(result.paragraphs, "paragraph")} in the result`
						: "Paste some text above to see the result."
				}
			/>
		</ToolShell>
	);
}
