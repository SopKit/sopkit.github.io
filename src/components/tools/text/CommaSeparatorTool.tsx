"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ToolModeTabs, ToolShell } from "@/components/tools/shared/design-system";
import { joinItems, splitItems, type QuoteStyle, type WrapStyle } from "@/lib/text/list-separators";
import { OptionSelect, OptionSwitch, TextInputPanel, TextResultPanel, formatCount } from "./TextWorkbench";

const COLUMN_SAMPLE = "Mumbai\nDelhi\nBengaluru\n\nPune";
const ROW_SAMPLE = 'Mumbai, Delhi, "Panaji, Goa", Pune';

type Separator = "comma-space" | "comma" | "semicolon" | "pipe" | "tab" | "space";

const SEPARATORS: readonly { value: Separator; label: string; text: string }[] = [
	{ value: "comma-space", label: "Comma and space", text: ", " },
	{ value: "comma", label: "Comma only", text: "," },
	{ value: "semicolon", label: "Semicolon", text: "; " },
	{ value: "pipe", label: "Vertical bar |", text: " | " },
	{ value: "tab", label: "Tab", text: "\t" },
	{ value: "space", label: "Space", text: " " },
];
const SPLITTERS = SEPARATORS.filter((option) => option.value !== "comma-space").map((option) =>
	option.value === "comma" ? { ...option, label: "Comma" } : option,
);

const QUOTES: readonly { value: QuoteStyle; label: string }[] = [
	{ value: "none", label: "None" },
	{ value: "single", label: "'Single' (SQL)" },
	{ value: "double", label: '"Double" (CSV, JSON)' },
];
const WRAPS: readonly { value: WrapStyle; label: string }[] = [
	{ value: "none", label: "Nothing" },
	{ value: "round", label: "( ) for SQL IN" },
	{ value: "square", label: "[ ] for an array" },
];

export default function CommaSeparatorTool() {
	const [mode, setMode] = useState("join");
	const [column, setColumn] = useState(COLUMN_SAMPLE);
	const [row, setRow] = useState(ROW_SAMPLE);
	const [separator, setSeparator] = useState<Separator>("comma-space");
	const [splitter, setSplitter] = useState<Separator>("comma");
	const [quote, setQuote] = useState<QuoteStyle>("none");
	const [wrap, setWrap] = useState<WrapStyle>("none");
	const [skipBlank, setSkipBlank] = useState(true);
	const [removeDuplicates, setRemoveDuplicates] = useState(false);

	const pastedColumn = useDeferredValue(column);
	const pastedRow = useDeferredValue(row);
	const joined = useMemo(
		() =>
			joinItems(pastedColumn, {
				separator: SEPARATORS.find((option) => option.value === separator)?.text ?? ", ",
				quote,
				wrap,
				skipBlank,
				removeDuplicates,
			}),
		[pastedColumn, separator, quote, wrap, skipBlank, removeDuplicates],
	);
	const split = useMemo(() => {
		const mark = SEPARATORS.find((option) => option.value === splitter)?.text.trim();
		const items = splitItems(pastedRow, mark || (splitter === "tab" ? "\t" : " "), skipBlank);
		return removeDuplicates ? [...new Set(items)] : items;
	}, [pastedRow, splitter, skipBlank, removeDuplicates]);

	const cleaning = (
		<>
			<OptionSwitch label="Skip empty items" checked={skipBlank} onChange={setSkipBlank} />
			<OptionSwitch label="Remove duplicates" checked={removeDuplicates} onChange={setRemoveDuplicates} />
		</>
	);

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="Direction"
				value={mode}
				onChange={setMode}
				tabs={[
					{ value: "join", label: "Lines to commas" },
					{ value: "split", label: "Commas to lines" },
				]}
			/>
			{mode === "join" ? (
				<>
					<TextInputPanel
						title="One item per line"
						label="Column of items, one per line"
						placeholder="Paste a column from a spreadsheet"
						value={column}
						onChange={setColumn}
						sample={COLUMN_SAMPLE}
					>
						<div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
							<OptionSelect label="Separator" value={separator} onChange={setSeparator} options={SEPARATORS} />
							<OptionSelect label="Quotes around each item" value={quote} onChange={setQuote} options={QUOTES} />
							<OptionSelect label="Around the whole list" value={wrap} onChange={setWrap} options={WRAPS} />
						</div>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{cleaning}</div>
					</TextInputPanel>
					<TextResultPanel
						title="Separated list"
						label="Separated list"
						fileName="separated-list.txt"
						value={joined.text}
						summary={joined.items ? formatCount(joined.items, "item") : "Paste a column of items above."}
					>
						{joined.conflicts > 0 && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{joined.conflicts === 1
									? "1 item already contains the separator, so it would be read as two or more."
									: `${joined.conflicts.toLocaleString("en-US")} items already contain the separator, so each would be read as two or more.`}{" "}
								Add quotes or choose another separator.
							</p>
						)}
					</TextResultPanel>
				</>
			) : (
				<>
					<TextInputPanel
						title="Separated list"
						label="List with separators"
						placeholder="Paste a list such as red, green, blue"
						value={row}
						onChange={setRow}
						sample={ROW_SAMPLE}
					>
						<div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
							<OptionSelect label="Split at" value={splitter} onChange={setSplitter} options={SPLITTERS} />
							{cleaning}
						</div>
					</TextInputPanel>
					<TextResultPanel
						title="One item per line"
						label="Items, one per line"
						fileName="items.txt"
						value={split.join("\n")}
						summary={split.length ? formatCount(split.length, "item") : "Paste a separated list above."}
					/>
				</>
			)}
		</ToolShell>
	);
}
