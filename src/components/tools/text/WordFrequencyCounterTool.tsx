"use client";

import { Trash2 } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import { CopyButton, ResultHeader, SaveButton, SelectField, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolDropzone, ToolField, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { decodeCsv, writeCsv } from "@/lib/csv/table";
import { countPhrases } from "@/lib/text/word-frequency";

const SAMPLE = "The tea shop opens at eight. The owner makes the tea himself, and the regulars don't order: the tea is on the table before they sit down.\n\nOn Sundays the shop opens late, and the tea still runs out by noon.";
const SHOWN = 200;

type Size = "1" | "2" | "3";

export default function WordFrequencyCounterTool() {
	const [text, setText] = useState(SAMPLE);
	const [size, setSize] = useState<Size>("1");
	const [minimum, setMinimum] = useState<"1" | "2" | "3" | "5">("1");
	const [hideCommon, setHideCommon] = useState(true);
	const [hideNumbers, setHideNumbers] = useState(false);
	const [matchCase, setMatchCase] = useState(false);
	const [extra, setExtra] = useState("");
	const settled = useDeferredValue(text);

	const result = useMemo(() => countPhrases(settled, { size: Number(size), minimum: Number(minimum), hideCommon, hideNumbers, matchCase, hide: extra.split(/[\s,;]+/).filter(Boolean) }), [settled, size, minimum, hideCommon, hideNumbers, matchCase, extra]);
	const share = (count: number) => (result.total ? (count / result.total) * 100 : 0);
	const csv = useMemo(
		() => writeCsv([[size === "1" ? "word" : "phrase", "count", "percent"], ...result.items.map((item) => [item.phrase, String(item.count), share(item.count).toFixed(2)])], { delimiter: ",", newline: "\r\n", bom: true }),
		[result, size],
	);
	const top = result.items[0]?.count ?? 1;
	const unit = size === "1" ? "words" : "phrases";

	const open = async (file: File | undefined) => {
		if (!file || file.size > 20 * 1024 * 1024) return;
		try {
			setText(decodeCsv(new Uint8Array(await file.arrayBuffer())).text.replace(/^\ufeff/, ""));
		} catch {
			setText(`${file.name} is not a text file. Copy the text out of it and paste it here.`);
		}
	};

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="Text to count" fieldId="frequency-text">
					<Textarea id="frequency-text" value={text} onChange={(event) => setText(event.target.value)} className="min-h-52" placeholder="Paste an article, an essay or a transcript" />
				</ToolField>
				{(text === SAMPLE || !text.trim()) && <ToolDropzone title="Open a text file" subtitle="TXT, MD, CSV or another text file, up to 20 MB" accept="text/*,.md,.csv,.srt,.html" onFiles={(files) => void open(files[0])} enablePaste={false} />}
				<div>
					<Button type="button" size="sm" variant="ghost" onClick={() => setText("")} disabled={!text}>
						<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
					</Button>
				</div>
				<div className="grid gap-4 sm:grid-cols-2">
					<SelectField label="Count" value={size} onChange={setSize} options={[{ value: "1", label: "Single words" }, { value: "2", label: "Phrases of two words" }, { value: "3", label: "Phrases of three words" }]} />
					<SelectField label="Show from" value={minimum} onChange={setMinimum} options={[{ value: "1", label: "1 time" }, { value: "2", label: "2 times" }, { value: "3", label: "3 times" }, { value: "5", label: "5 times" }]} />
					<SwitchRow id="frequency-common" label="Hide the, and, of and similar" hint={size === "1" ? "English words with little meaning of their own" : "Hides phrases that start or end with one"} checked={hideCommon} onChange={setHideCommon} />
					<SwitchRow id="frequency-numbers" label="Hide numbers" checked={hideNumbers} onChange={setHideNumbers} />
					<SwitchRow id="frequency-case" label="Keep Tea and tea apart" checked={matchCase} onChange={setMatchCase} />
					<ToolField label="Words to leave out" fieldId="frequency-hide" hint="With spaces or commas between them">
						<Input id="frequency-hide" value={extra} onChange={(event) => setExtra(event.target.value)} placeholder="chapter, page" autoComplete="off" />
					</ToolField>
				</div>
			</ToolPanel>
			<ToolPanel>
				<ResultHeader title={<span role="status">{result.words.toLocaleString("en-US")} words, {result.different.toLocaleString("en-US")} different</span>}>
					<CopyButton text={result.items.map((item) => `${item.phrase}\t${item.count}\t${share(item.count).toFixed(2)}%`).join("\n")} label="Copy table" variant="default" />
					<SaveButton content={csv} name="word-frequency.csv" type="text/csv;charset=utf-8" label="Download .csv" disabled={!result.items.length} />
				</ResultHeader>
				{result.items.length ? (
					<div className="max-h-[34rem] overflow-auto rounded-xl border border-(--color-border)" role="region" aria-label="Frequency table" tabIndex={0}>
						<table className="w-full text-left text-sm">
							<thead>
								<tr className="border-b border-(--color-border) bg-(--color-background-muted) text-(--color-text-secondary)">
									<th scope="col" className="px-3 py-2 font-semibold">{size === "1" ? "Word" : "Phrase"}</th>
									<th scope="col" className="px-3 py-2 text-right font-semibold">Count</th>
									<th scope="col" className="px-3 py-2 text-right font-semibold">Share</th>
								</tr>
							</thead>
							<tbody>
								{result.items.slice(0, SHOWN).map((item) => (
									<tr key={item.phrase} className="border-b border-(--color-border) last:border-b-0 text-(--color-text-primary)">
										<td className="px-3 py-2">
											<span className="break-words">{item.phrase}</span>
											<span className="mt-1 block h-1 rounded-full bg-(--color-accent)" style={{ width: `${Math.max(2, (item.count / top) * 100)}%` }} aria-hidden="true" />
										</td>
										<td className="px-3 py-2 text-right tabular-nums">{item.count.toLocaleString("en-US")}</td>
										<td className="px-3 py-2 text-right tabular-nums">{share(item.count).toFixed(1)}%</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				) : (
					<p className="text-sm text-(--color-text-secondary)">{settled.trim() ? `No ${unit} left to show. Turn off a filter or lower "Show from".` : "Paste some text to start."}</p>
				)}
				{result.items.length > SHOWN && <p className="text-sm text-(--color-text-secondary)">The first {SHOWN} are shown. Copy and download include all {result.items.length.toLocaleString("en-US")}.</p>}
				<p className="text-sm text-(--color-text-secondary)">The share is the part of all {size === "1" ? "words" : `${size === "2" ? "two" : "three"}-word groups`} in the text, hidden ones included.</p>
			</ToolPanel>
		</ToolShell>
	);
}
