"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Shuffle } from "lucide-react";
import { ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { sortLines, splitLines, type SortMethod } from "@/lib/text/line-tools";
import { OptionSelect, OptionSwitch, TextInputPanel, TextResultPanel, formatCount } from "./TextWorkbench";

const SAMPLE = "chapter 10\nChapter 2\nappendix\nchapter 1\nChapter 20\nchapter 3";

const METHODS: readonly { value: SortMethod; label: string }[] = [
	{ value: "alphabetical", label: "Alphabetical (A to Z)" },
	{ value: "natural", label: "Natural (item 2 before item 10)" },
	{ value: "numerical", label: "By the first number in the line" },
	{ value: "length", label: "By line length" },
	{ value: "random", label: "Random order" },
];

const DIRECTIONS: Record<Exclude<SortMethod, "random">, [string, string]> = {
	alphabetical: ["A to Z", "Z to A"],
	natural: ["A to Z, low to high", "Z to A, high to low"],
	numerical: ["Low to high", "High to low"],
	length: ["Short to long", "Long to short"],
};

export default function LineSorterTool() {
	const [text, setText] = useState(SAMPLE);
	const [method, setMethod] = useState<SortMethod>("alphabetical");
	const [direction, setDirection] = useState<"up" | "down">("up");
	const [caseSensitive, setCaseSensitive] = useState(false);
	const [removeBlank, setRemoveBlank] = useState(true);
	const [removeDuplicates, setRemoveDuplicates] = useState(false);
	const [round, setRound] = useState(0);

	const pasted = useDeferredValue(text);
	const total = useMemo(() => (pasted ? splitLines(pasted).length : 0), [pasted]);
	const sorted = useMemo(
		() => sortLines(pasted, { method, descending: direction === "down", caseSensitive, removeBlank, removeDuplicates }),
		// `round` asks for a new random order of the same lines.
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[pasted, method, direction, caseSensitive, removeBlank, removeDuplicates, round],
	);
	const [up, down] = DIRECTIONS[method === "random" ? "alphabetical" : method];
	const dropped = total - sorted.length;

	return (
		<ToolShell>
			<TextInputPanel
				title="Lines to sort"
				label="Lines to sort"
				placeholder="Paste one item per line"
				value={text}
				onChange={setText}
				sample={SAMPLE}
				summary={formatCount(total, "line")}
			>
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
					<OptionSelect label="Sort by" value={method} onChange={setMethod} options={METHODS} />
					{method === "random" ? (
						<Button type="button" variant="outline" onClick={() => setRound((value) => value + 1)} className="h-11">
							<Shuffle className="h-4 w-4" aria-hidden="true" /> Shuffle again
						</Button>
					) : (
						<OptionSelect
							label="Order"
							value={direction}
							onChange={setDirection}
							options={[
								{ value: "up", label: up },
								{ value: "down", label: down },
							]}
						/>
					)}
					<OptionSwitch label="Remove blank lines" checked={removeBlank} onChange={setRemoveBlank} />
					<OptionSwitch label="Remove duplicates" checked={removeDuplicates} onChange={setRemoveDuplicates} />
					{(method === "alphabetical" || method === "natural" || removeDuplicates) && (
						<OptionSwitch label="Case sensitive (capitals first)" checked={caseSensitive} onChange={setCaseSensitive} />
					)}
				</div>
			</TextInputPanel>
			<TextResultPanel
				title="Sorted lines"
				label="Sorted lines"
				fileName="sorted-lines.txt"
				value={sorted.join("\n")}
				summary={
					sorted.length
						? `${formatCount(sorted.length, "line")} sorted${dropped > 0 ? `, ${formatCount(dropped, "line")} removed` : ""}`
						: "Paste some lines above to sort them."
				}
			/>
		</ToolShell>
	);
}
