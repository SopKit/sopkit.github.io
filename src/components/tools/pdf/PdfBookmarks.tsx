"use client";

import { useEffect, useMemo, useState } from "react";
import { Bookmark as BookmarkIcon } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { loadEngineTool } from "@/lib/engines/engine-loader";
import type { EngineOutputItem } from "@/lib/engines/types";
import { type BookmarkRow, readLines, toLines, toTree } from "@/lib/pdf/bookmark-lines";
import { ErrorNote, PdfFilePanel, PdfResultPanel, RunButton, usePdfFile, usePdfJob } from "./pdf-parts";

export default function PdfBookmarks() {
	const { busy, error, result, clear, start } = usePdfJob();
	const { file, pageCount, refused, choose, remove } = usePdfFile(clear);
	const [text, setText] = useState("");
	const [offset, setOffset] = useState("0");
	const [panel, setPanel] = useState(true);
	const [found, setFound] = useState<number | null>(null);

	// Start from the bookmarks the file already has.
	useEffect(() => {
		let stale = false;
		setFound(null);
		setText("");
		if (!file || !pageCount) return;
		(async () => {
			const engine = await loadEngineTool("pdf", "pdf-bookmarks-export");
			const [output] = (await engine?.run?.({ files: [file] })) as EngineOutputItem[];
			if (stale) return;
			const lines = toLines(JSON.parse(output.text ?? "[]"));
			setText(lines);
			setFound(lines ? lines.split("\n").length : 0);
		})().catch(() => !stale && setFound(0));
		return () => {
			stale = true;
		};
	}, [file, pageCount]);

	const { rows, problem } = useMemo((): { rows: BookmarkRow[]; problem: string } => {
		if (!pageCount) return { rows: [], problem: "" };
		try {
			return { rows: readLines(text, pageCount, Math.trunc(Number(offset)) || 0), problem: "" };
		} catch (cause) {
			return { rows: [], problem: cause instanceof Error ? cause.message : String(cause) };
		}
	}, [text, pageCount, offset]);

	const run = () =>
		start(async () => {
			const engine = await loadEngineTool("pdf", "pdf-bookmarks-editor");
			const [output] = (await engine?.run?.({ files: [file], bookmarks: JSON.stringify(toTree(rows)), panel })) as EngineOutputItem[];
			return {
				blob: output.blob as Blob,
				name: output.name ?? "bookmarks.pdf",
				summary: rows.length ? `${rows.length} ${rows.length === 1 ? "bookmark" : "bookmarks"} saved.${panel ? " Most desktop readers open the file with the list showing." : ""}` : "All bookmarks were removed.",
			};
		}, "The bookmarks could not be saved.");

	return (
		<ToolShell>
			<PdfFilePanel refused={refused} file={file} pageCount={pageCount} onFiles={choose} onRemove={remove} />
			<ToolPanel>
				<ToolSectionTitle title="Bookmarks" />
				{found !== null && (
					<p className="text-sm" role="status">
						{found ? `This PDF has ${found} ${found === 1 ? "bookmark" : "bookmarks"}. Change the lines below, or replace them.` : "This PDF has no bookmarks yet. Write or paste them below."}
					</p>
				)}
				<ToolField label="One bookmark per line: title | page" hint="Two spaces at the start put a line under the one above. A contents page pasted from a book, with dots before the page number, works too." error={problem || undefined}>
					<Textarea
						rows={10}
						className="font-mono"
						spellCheck={false}
						value={text}
						placeholder={"Introduction | 1\nChapter 1 | 3\n  First steps | 4\nChapter 2 | 9"}
						onChange={(event) => {
							clear();
							setText(event.target.value);
						}}
					/>
				</ToolField>
				<div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
					<ToolField
						label="Add to every page number"
						type="number"
						step={1}
						value={offset}
						hint="If printed page 1 is the 13th sheet of the PDF, type 12."
						onChange={(event) => {
							clear();
							setOffset(event.target.value);
						}}
					/>
					<div className="flex items-center gap-3 pt-7 text-sm">
						<Switch
							id="bookmark-panel"
							checked={panel}
							onCheckedChange={(value) => {
								clear();
								setPanel(value);
							}}
						/>
						<label htmlFor="bookmark-panel">Open the PDF with the bookmark list showing</label>
					</div>
				</div>
				{rows.length > 0 && (
					<details className="text-sm">
						<summary className="cursor-pointer">Check: {rows.length} {rows.length === 1 ? "bookmark" : "bookmarks"} and where they lead</summary>
						<ol className="mt-2 max-h-72 space-y-1 overflow-auto">
							{rows.map((row, index) => (
								// biome-ignore lint/suspicious/noArrayIndexKey: lines are only known by their place
								<li key={index} className="flex justify-between gap-3" style={{ paddingLeft: `${Math.min(row.depth, 8)}rem` }}>
									<span className="min-w-0 break-words">{row.title}</span>
									<span className="shrink-0 text-(--color-text-secondary)">{row.url ? "web link" : row.page ? `page ${row.page}` : "no page"}</span>
								</li>
							))}
						</ol>
					</details>
				)}
			</ToolPanel>
			<RunButton busy={busy} busyLabel="Saving..." disabled={!pageCount || Boolean(problem) || (!rows.length && !found)} icon={<BookmarkIcon className="h-4 w-4" aria-hidden="true" />} onClick={run}>
				Save bookmarks
			</RunButton>
			<ErrorNote message={error} />
			<PdfResultPanel title="PDF with bookmarks" result={result} />
		</ToolShell>
	);
}
