"use client";

import { ArrowLeftRight, Trash2 } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import { CopyButton, ErrorNote, NoteList, ResultHeader, SaveButton, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolDropzone, ToolField, ToolModeTabs, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { decodeCsv } from "@/lib/csv/table";
import { compareTexts, type Row, type Side, toPatch } from "@/lib/text/compare";
import { cn } from "@/lib/utils";

const SAMPLE_A = "Meeting on Monday at 10:00\nBring the signed contract\nCall Ravi about the invoice\nLunch is included";
const SAMPLE_B = "Meeting on Tuesday at 10:30\nBring the signed contract\nBook the small room\nCall Ravi about the invoice";

const MAX_FILE = 10 * 1024 * 1024;
const STEP = 1000;
const CONTEXT = 2;

const REMOVED = "bg-(--color-background-red)";
const ADDED = "bg-(--color-background-green)";

type View = "side" | "one";
/** A row of the result, or the number of equal lines that are folded at this place. */
type Entry = { row: Row; key: number } | { hidden: number; key: number };

function Line({ side, tone }: { side: Side | null; tone: "removed" | "added" | "" }) {
	if (!side) return <span className="block min-h-6" />;
	const Mark = tone === "removed" ? "del" : "ins";
	return (
		<span className="flex gap-2">
			<span className="w-9 shrink-0 select-none text-right text-xs leading-6 text-(--color-text-secondary)" aria-hidden="true">{side.line}</span>
			<span className="w-3 shrink-0 select-none leading-6" aria-hidden="true">{tone === "removed" ? "-" : tone === "added" ? "+" : ""}</span>
			<span className="min-w-0 flex-1 whitespace-pre-wrap leading-6 [overflow-wrap:anywhere]">
				{side.pieces.map((piece, i) =>
					piece.changed && tone ? (
						<Mark key={i} className={cn("rounded-lg px-0.5 font-semibold no-underline outline outline-1 outline-(--color-border-emphasized)", tone === "removed" ? REMOVED : ADDED)}>{piece.text}</Mark>
					) : (
						<span key={i}>{piece.text}</span>
					),
				)}
			</span>
		</span>
	);
}

function fold(rows: Row[], onlyChanges: boolean): Entry[] {
	if (!onlyChanges) return rows.map((row, key) => ({ row, key }));
	const near = new Uint8Array(rows.length);
	rows.forEach((row, i) => {
		if (row.kind !== "same") near.fill(1, Math.max(0, i - CONTEXT), i + CONTEXT + 1);
	});
	const list: Entry[] = [];
	for (let i = 0; i < rows.length; i++) {
		if (near[i]) {
			list.push({ row: rows[i], key: i });
			continue;
		}
		let end = i;
		while (end < rows.length && !near[end]) end++;
		list.push({ hidden: end - i, key: i });
		i = end - 1;
	}
	return list;
}

export default function TextCompareTool() {
	const [left, setLeft] = useState(SAMPLE_A);
	const [right, setRight] = useState(SAMPLE_B);
	const [view, setView] = useState<View>("side");
	const [ignoreCase, setIgnoreCase] = useState(false);
	const [ignoreSpaces, setIgnoreSpaces] = useState(false);
	const [ignoreBlankLines, setIgnoreBlankLines] = useState(false);
	const [letters, setLetters] = useState(false);
	const [onlyChanges, setOnlyChanges] = useState(false);
	const [shown, setShown] = useState(STEP);
	const [fileError, setFileError] = useState("");
	const [a, b] = [useDeferredValue(left), useDeferredValue(right)];

	const result = useMemo(() => compareTexts(a, b, { ignoreCase, ignoreSpaces, ignoreBlankLines, letters }), [a, b, ignoreCase, ignoreSpaces, ignoreBlankLines, letters]);
	const entries = useMemo(() => fold(result.rows, onlyChanges), [result, onlyChanges]);
	const equal = result.changed + result.removed + result.added === 0;
	const patch = useMemo(() => (equal ? "" : `--- first.txt\n+++ second.txt\n${toPatch(result.rows)}\n`), [equal, result]);
	const empty = !a && !b;

	const open = async (files: File[]) => {
		try {
			const texts: string[] = [];
			for (const file of files.slice(0, 2)) {
				if (file.size > MAX_FILE) throw new Error(`${file.name} is larger than 10 MB.`);
				texts.push(decodeCsv(new Uint8Array(await file.arrayBuffer())).text.replace(/^\ufeff/, ""));
			}
			if (texts.length === 2) {
				setLeft(texts[0]);
				setRight(texts[1]);
			} else if (left === SAMPLE_A || !left) {
				setLeft(texts[0]);
				setRight("");
			} else setRight(texts[0]);
			setFileError("");
		} catch (error) {
			setFileError(error instanceof Error && error.message.includes("larger") ? error.message : "The file is not a text file. For PDF and Word files, copy the text and paste it here.");
		}
	};

	const row = (entry: Entry) => {
		if ("hidden" in entry) {
			return (
				<li key={`h${entry.key}`} className="border-b border-(--color-border) bg-(--color-background-muted) px-3 py-1.5 text-xs text-(--color-text-secondary)">
					{entry.hidden.toLocaleString("en-US")} equal {entry.hidden === 1 ? "line" : "lines"}
				</li>
			);
		}
		const { kind, left: before, right: after } = entry.row;
		if (kind === "same") {
			return (
				<li key={entry.key} className={cn("border-b border-(--color-border) px-2", view === "side" && "md:grid md:grid-cols-2 md:gap-3")}>
					<Line side={before} tone="" />
					{view === "side" && <span className="hidden md:block" aria-hidden="true"><Line side={after} tone="" /></span>}
				</li>
			);
		}
		return (
			<li key={entry.key} className={cn("border-b border-(--color-border)", view === "side" && "md:grid md:grid-cols-2")}>
				<span className={cn("block px-2", before ? REMOVED : "hidden", view === "side" && "md:block")}>
					{before && <span className="sr-only">Left text only: </span>}
					<Line side={before} tone="removed" />
				</span>
				<span className={cn("block px-2", after ? ADDED : "hidden", view === "side" && "md:block")}>
					{after && <span className="sr-only">Right text only: </span>}
					<Line side={after} tone="added" />
				</span>
			</li>
		);
	};

	return (
		<ToolShell>
			<ToolPanel>
				<div className="grid gap-4 md:grid-cols-2">
					<ToolField label="First text" fieldId="compare-left">
						<Textarea id="compare-left" value={left} onChange={(event) => setLeft(event.target.value)} spellCheck={false} className="min-h-44 text-sm" placeholder="Paste the old version" />
					</ToolField>
					<ToolField label="Second text" fieldId="compare-right">
						<Textarea id="compare-right" value={right} onChange={(event) => setRight(event.target.value)} spellCheck={false} className="min-h-44 text-sm" placeholder="Paste the new version" />
					</ToolField>
				</div>
				{(left === SAMPLE_A || !left || !right) && (
					<ToolDropzone title="Open two text files" subtitle="The first file goes left, the second right. TXT, MD, CSV, code, up to 10 MB each" accept="text/*,.md,.csv,.json,.xml,.yml,.yaml,.js,.ts,.py,.java,.sql,.log,.srt" multiple onFiles={(files) => void open(files)} enablePaste={false} />
				)}
				{fileError && <ErrorNote>{fileError}</ErrorNote>}
				<div className="flex flex-wrap gap-2">
					<Button type="button" size="sm" variant="outline" onClick={() => { setLeft(right); setRight(left); }} disabled={!left && !right}>
						<ArrowLeftRight className="h-4 w-4" aria-hidden="true" /> Swap sides
					</Button>
					<Button type="button" size="sm" variant="ghost" onClick={() => { setLeft(""); setRight(""); setFileError(""); }} disabled={!left && !right}>
						<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear both
					</Button>
				</div>
				<div className="grid gap-4 sm:grid-cols-2">
					<SwitchRow id="compare-case" label="Ignore capital letters" checked={ignoreCase} onChange={setIgnoreCase} />
					<SwitchRow id="compare-spaces" label="Ignore extra spaces" checked={ignoreSpaces} onChange={setIgnoreSpaces} />
					<SwitchRow id="compare-blank" label="Ignore blank lines" checked={ignoreBlankLines} onChange={setIgnoreBlankLines} />
					<SwitchRow id="compare-letters" label="Mark single letters" hint="Shows the changed letters of a word, not the whole word" checked={letters} onChange={setLetters} />
				</div>
			</ToolPanel>
			<ToolPanel>
				<ResultHeader title="Differences">
					<CopyButton text={patch} label="Copy as patch" />
					<SaveButton content={patch} name="differences.diff" label="Download .diff" disabled={!patch} />
				</ResultHeader>
				<p role="status" className="text-sm text-(--color-text-primary)">
					{empty
						? "Paste a text on each side."
						: equal
							? "The two texts are the same."
							: `${result.changed.toLocaleString("en-US")} changed, ${result.added.toLocaleString("en-US")} added and ${result.removed.toLocaleString("en-US")} removed ${result.changed + result.added + result.removed === 1 ? "line" : "lines"}. ${result.same.toLocaleString("en-US")} ${result.same === 1 ? "line is" : "lines are"} equal.`}
				</p>
				{result.rough && <NoteList notes={["The texts differ so much that only their equal start and end were matched."]} />}
				{!empty && !equal && (
					<>
						<ToolModeTabs ariaLabel="Layout" value={view} onChange={(value) => setView(value as View)} tabs={[{ value: "side", label: "Side by side" }, { value: "one", label: "One column" }]} />
						<SwitchRow id="compare-only" label="Show only the changes" checked={onlyChanges} onChange={setOnlyChanges} />
						<ol className="overflow-hidden rounded-xl border border-(--color-border) font-mono text-sm text-(--color-text-primary)" aria-label="Compared lines">
							{entries.slice(0, shown).map(row)}
						</ol>
						{entries.length > shown && (
							<Button type="button" variant="outline" onClick={() => setShown(shown + STEP)}>
								Show {Math.min(STEP, entries.length - shown).toLocaleString("en-US")} more of {(entries.length - shown).toLocaleString("en-US")} lines
							</Button>
						)}
					</>
				)}
			</ToolPanel>
		</ToolShell>
	);
}
