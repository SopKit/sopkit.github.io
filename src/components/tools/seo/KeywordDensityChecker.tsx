"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { SwitchRow } from "@/components/tools/seo/HeadTagOutput";
import { ToolField, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { densityReport } from "@/lib/seo-tools/keyword-density";

const SAMPLE_TEXT =
	"Filter coffee starts with a coarse grind. Put two spoons of ground coffee in the upper cup, press lightly and pour hot water over it. Leave it for ten minutes. The strong coffee that collects below is called decoction. Mix one part decoction with three parts hot milk, add sugar and pour it between two cups until it froths. Good filter coffee needs fresh powder, so buy small packs.";
const SAMPLE_KEYWORD = "filter coffee";

export default function KeywordDensityChecker() {
	const [text, setText] = useState(SAMPLE_TEXT);
	const [keyword, setKeyword] = useState(SAMPLE_KEYWORD);
	const [hideCommon, setHideCommon] = useState(true);
	const [size, setSize] = useState("1");
	// Counting a book-length text takes a moment; typing should not wait for it.
	const settled = useDeferredValue(text);
	const report = useMemo(() => densityReport(settled, keyword, hideCommon), [settled, keyword, hideCommon]);
	const { focus } = report;
	const rows = report.top[Number(size) as 1 | 2 | 3];

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="Your text" hint="An example is filled in. Paste your own over it.">
					<Textarea rows={9} value={text} onChange={(event) => setText(event.target.value)} />
				</ToolField>
				<ToolField label="Keyword or phrase to count (optional)" value={keyword} onChange={(event) => setKeyword(event.target.value)} />
				<div>
					<Button
						type="button"
						variant="outline"
						onClick={() => {
							setText("");
							setKeyword("");
						}}
					>
						Clear
					</Button>
				</div>
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="Result" subtitle={`${report.totalWords.toLocaleString("en-US")} words, ${report.uniqueWords.toLocaleString("en-US")} different ones`} />
				{!report.totalWords ? (
					<p role="status" className="text-sm text-(--color-text-secondary)">
						Paste some text to count its words.
					</p>
				) : focus ? (
					<div role="status" className="space-y-1">
						<p className="text-2xl font-semibold tabular-nums">{focus.density.toFixed(2)}%</p>
						<p className="text-sm break-words">
							“{focus.phrase}” appears {focus.count} {focus.count === 1 ? "time" : "times"} in {report.totalWords.toLocaleString("en-US")} words.
							{focus.firstAt ? ` First use: word ${focus.firstAt}.` : " Only the exact words count, so check spelling and plural forms."}
						</p>
					</div>
				) : (
					<p role="status" className="text-sm text-(--color-text-secondary)">
						Type a keyword to see its share of the text.
					</p>
				)}
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="Most used" />
				<ToolModeTabs
					ariaLabel="Phrase length"
					value={size}
					onChange={setSize}
					tabs={[
						{ value: "1", label: "1 word" },
						{ value: "2", label: "2 words" },
						{ value: "3", label: "3 words" },
					]}
				/>
				<SwitchRow id="density-common" label="Hide common English words such as the, of and to" checked={hideCommon} onChange={setHideCommon} />
				{rows.length ? (
					<table className="w-full table-fixed text-left text-sm">
						<thead>
							<tr className="border-b border-(--color-border)">
								<th scope="col" className="py-2 font-semibold">
									{size === "1" ? "Word" : "Phrase"}
								</th>
								<th scope="col" className="w-20 py-2 text-right font-semibold">
									Times
								</th>
								<th scope="col" className="w-24 py-2 text-right font-semibold">
									Density
								</th>
							</tr>
						</thead>
						<tbody>
							{rows.map((row) => (
								<tr key={row.phrase} className="border-b border-(--color-border)">
									<td className="py-2 break-words">{row.phrase}</td>
									<td className="py-2 text-right tabular-nums">{row.count}</td>
									<td className="py-2 text-right tabular-nums">{row.density.toFixed(2)}%</td>
								</tr>
							))}
						</tbody>
					</table>
				) : (
					<p className="text-sm text-(--color-text-secondary)">{report.totalWords && size !== "1" ? `No ${size}-word phrase is used twice.` : "Nothing to list yet."}</p>
				)}
			</ToolPanel>
		</ToolShell>
	);
}
