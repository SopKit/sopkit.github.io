"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { CopyButton, ErrorNote, ResultHeader, SaveButton, SelectField } from "@/components/tools/developer/dev-ui";
import { ToolDropzone, ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { type Counter, countCharacters, countWords, estimateTokens, type KeepWhole, splitText } from "@/lib/ai/chunks";

type Unit = "tokens" | "words" | "characters";

const SAMPLE = `A sourdough starter is flour and water in which wild yeast and bacteria have settled. Feed it at the same time each day and it becomes predictable.

In a kitchen at 21 °C, one feed a day is enough. At 30 °C or more, the same starter peaks after four or five hours, so it needs a second feed or a cooler spot. Taste it before you feed it. A sharp smell of nail polish means it is hungry, not spoiled.

To rest it, stir in enough flour to make a stiff dough and keep it in the fridge. It can wait for two weeks. Give it two feeds at room temperature before you bake with it again.`;
const MAX_CHARACTERS = 2_000_000;
/** More rows than this make the page slow; the downloads always hold every chunk. */
const SHOWN = 100;

export default function TextChunkSplitter() {
	const [text, setText] = useState(SAMPLE);
	const [unit, setUnit] = useState<Unit>("tokens");
	const [size, setSize] = useState("60");
	const [overlap, setOverlap] = useState("10");
	const [keep, setKeep] = useState<KeepWhole>("paragraphs");
	const [touched, setTouched] = useState(false);
	const [exact, setExact] = useState<Counter | null>(null);
	const [problem, setProblem] = useState("");

	// The tokenizer is about 2 MB, so it loads after the first change and not with the page.
	const wantsTokens = touched && unit === "tokens";
	useEffect(() => {
		if (!wantsTokens || exact) return;
		let gone = false;
		import("gpt-tokenizer/encoding/o200k_base")
			.then(({ countTokens }) => {
				if (!gone) setExact(() => (part: string) => countTokens(part, { allowedSpecial: new Set(), disallowedSpecial: new Set() }));
			})
			.catch(() => {
				if (!gone) setProblem("The token counter could not be loaded, so token counts are estimates.");
			});
		return () => {
			gone = true;
		};
	}, [wantsTokens, exact]);

	const count = unit === "words" ? countWords : unit === "characters" ? countCharacters : (exact ?? estimateTokens);
	const estimated = unit === "tokens" && !exact;
	const about = estimated ? "about " : "";
	// Long documents keep typing smooth: the chunks follow a moment later.
	const settled = useDeferredValue(text);
	const result = useMemo(() => {
		try {
			if (settled.length > MAX_CHARACTERS) throw new Error("This page takes up to 2 million characters at a time. Split the file first.");
			return { chunks: splitText(settled, { size: size.trim() ? Number(size) : Number.NaN, overlap: overlap.trim() ? Number(overlap) : 0, keep, count }), error: "" };
		} catch (error) {
			return { chunks: [], error: (error as Error).message };
		}
	}, [settled, size, overlap, keep, count]);
	const total = useMemo(() => count(settled), [count, settled]);
	const { chunks } = result;

	const change = <T,>(set: (value: T) => void) => (value: T) => {
		setTouched(true);
		set(value);
	};
	const openFile = async ([file]: File[]) => {
		if (!file) return;
		try {
			const content = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
			setProblem("");
			change(setText)(content.replace(/\r\n?/g, "\n"));
		} catch {
			setProblem(`${file.name} is not UTF-8 text. Save it as plain text first. PDF and Word files need their text taken out before this step.`);
		}
	};
	const rows = chunks.map((chunk, index) => ({ index: index + 1, start: chunk.start, end: chunk.end, [unit]: chunk.size, text: chunk.text }));

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="Text to split">
					<Textarea rows={10} value={text} onChange={(event) => change(setText)(event.target.value)} />
				</ToolField>
				<div className="mt-3 flex flex-wrap gap-2">
					<Button variant="outline" size="sm" onClick={() => change(setText)("")}>
						Clear the text
					</Button>
					<Button variant="ghost" size="sm" onClick={() => change(setText)(SAMPLE)}>
						Show the example
					</Button>
				</div>
				<ToolDropzone className="mt-3" title="Open a text file" subtitle="TXT, MD, CSV, JSON or source code in UTF-8" accept=".txt,.md,.markdown,.csv,.json,.jsonl,.html,.xml,.log,.js,.ts,.py,text/*" onFiles={openFile} />
				{problem && <div className="mt-3"><ErrorNote>{problem}</ErrorNote></div>}
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle>Chunk settings</ToolSectionTitle>
				<div className="grid gap-4 sm:grid-cols-2">
					<SelectField label="Measure in" value={unit} onChange={change(setUnit)} options={[{ value: "tokens", label: "Tokens (GPT-4o and GPT-5)" }, { value: "words", label: "Words" }, { value: "characters", label: "Characters" }]} />
					<SelectField label="Cut at" value={keep} onChange={change(setKeep)} options={[{ value: "paragraphs", label: "Blank lines, then sentences" }, { value: "sentences", label: "Ends of sentences" }, { value: "words", label: "Any space, chunks as full as possible" }]} />
					<ToolField label="Largest chunk" inputMode="numeric" value={size} onChange={(event) => change(setSize)(event.target.value)} hint={`${unit}, at least 10`} />
					<ToolField label="Overlap" inputMode="numeric" value={overlap} onChange={(event) => change(setOverlap)(event.target.value)} hint={`${unit} repeated from the chunk before, at most half of the chunk`} />
				</div>
			</ToolPanel>

			{result.error ? (
				<ErrorNote>{result.error}</ErrorNote>
			) : (
				<ToolPanel>
					<ResultHeader title={`${chunks.length.toLocaleString("en-US")} ${chunks.length === 1 ? "chunk" : "chunks"}`}>
						<SaveButton content={chunks.map((chunk, index) => `--- ${index + 1} of ${chunks.length} ---\n${chunk.text}`).join("\n\n")} name="chunks.txt" label="TXT" disabled={!chunks.length} />
						<SaveButton content={JSON.stringify(rows, null, 2)} name="chunks.json" type="application/json" label="JSON" disabled={!chunks.length} />
						<SaveButton content={rows.map((row) => JSON.stringify(row)).join("\n")} name="chunks.jsonl" type="application/x-ndjson" label="JSONL" disabled={!chunks.length} />
					</ResultHeader>
					{chunks.length > 0 && (
						<p className="mt-2 text-sm text-(--color-text-secondary)" role="status">
							Whole text: {about}
							{total.toLocaleString("en-US")} {unit}. Largest chunk: {about}
							{Math.max(...chunks.slice(0, 100_000).map((chunk) => chunk.size)).toLocaleString("en-US")}.{estimated ? " Token numbers are estimates of 4 characters each until you change something." : ""}
						</p>
					)}
					<ol className="mt-3 space-y-3">
						{chunks.slice(0, SHOWN).map((chunk, index) => (
							<li key={chunk.start} className="rounded-(--radius-container) border border-(--color-border) p-3">
								<div className="flex items-center justify-between gap-2">
									<p className="text-sm font-medium text-(--color-text-primary)">
										Chunk {index + 1}
										<span className="font-normal text-(--color-text-secondary)">
											{" "}
											· {about}
											{chunk.size.toLocaleString("en-US")} {unit}
										</span>
									</p>
									<CopyButton text={chunk.text} ariaLabel={`Copy chunk ${index + 1}`} variant="ghost" />
								</div>
								<p className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-words text-sm text-(--color-text-primary)">{chunk.text}</p>
							</li>
						))}
					</ol>
					{chunks.length > SHOWN && <p className="mt-3 text-sm text-(--color-text-secondary)">The first {SHOWN} chunks are shown. The downloads hold all {chunks.length.toLocaleString("en-US")}.</p>}
					{!chunks.length && <p className="mt-3 text-sm text-(--color-text-secondary)">Paste a text or open a file.</p>}
				</ToolPanel>
			)}
		</ToolShell>
	);
}
