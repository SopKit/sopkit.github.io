"use client";

import { useState } from "react";
import { EyeOff } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { loadEngineTool } from "@/lib/engines/engine-loader";
import type { EngineOutputItem } from "@/lib/engines/types";
import { Choice, ErrorNote, PdfFilePanel, PdfResultPanel, RunButton, usePdfFile, usePdfJob } from "./pdf-parts";
import PdfStage, { type StageBox } from "./PdfStage";
import { usePdfView } from "./usePdfView";

const QUALITY: Record<string, number> = { "Screen (120 DPI)": 120, "Print (200 DPI)": 200, "Fine print (300 DPI)": 300 };

export default function PdfRedact() {
	const { busy, error, result, clear, start } = usePdfJob();
	const { file, pageCount, refused, choose, remove } = usePdfFile(clear);
	const { view } = usePdfView(pageCount ? file : null);
	const [page, setPage] = useState(1);
	const [areas, setAreas] = useState<Record<number, StageBox[]>>({});
	const [search, setSearch] = useState("");
	const [pages, setPages] = useState("");
	const [quality, setQuality] = useState("Print (200 DPI)");
	const marked = Object.entries(areas).filter(([, list]) => list.length);
	const total = marked.reduce((sum, [, list]) => sum + list.length, 0);

	const run = () =>
		start(async () => {
			const engine = await loadEngineTool("pdf", "pdf-redact");
			const [output] = (await engine?.run?.({ files: [file], search, pages, areas, dpi: QUALITY[quality] })) as EngineOutputItem[];
			return { blob: output.blob as Blob, name: output.name ?? "redacted.pdf", summary: output.text ?? "" };
		}, "The PDF could not be redacted.");

	return (
		<ToolShell>
			<PdfFilePanel refused={refused}
				file={file}
				pageCount={pageCount}
				onFiles={(files) => {
					setAreas({});
					setPage(1);
					choose(files);
				}}
				onRemove={remove}
			/>
			<ToolPanel>
				<ToolSectionTitle title="Text to remove" />
				<ToolField label="Words or phrases, one per line" hint="Capital letters and spaces do not matter. A part of a word is found too, so Ann also covers the Ann in Annual.">
					<Textarea
						rows={3}
						value={search}
						onChange={(event) => {
							clear();
							setSearch(event.target.value);
						}}
						placeholder={"Asha Verma\n4021 7788 1234"}
					/>
				</ToolField>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<ToolField
						label="Pages to search"
						placeholder="All pages"
						hint="For example 1, 3-5."
						value={pages}
						onChange={(event) => {
							clear();
							setPages(event.target.value);
						}}
					/>
					<Choice
						id="redact-quality"
						label="Picture quality of the new pages"
						value={quality}
						options={Object.keys(QUALITY)}
						onChange={(value) => {
							clear();
							setQuality(value);
						}}
					/>
				</div>
			</ToolPanel>
			{file && view && (
				<ToolPanel>
					<ToolSectionTitle title="Areas to black out" />
					<p className="text-sm text-(--color-text-secondary)">
						Drag over anything to hide: signatures, photos, or text in a scan.
						{total > 0 && ` Marked: ${total} ${total === 1 ? "area" : "areas"} on ${marked.length === 1 ? `page ${Number(marked[0][0]) + 1}` : `${marked.length} pages`}.`}
					</p>
					<PdfStage
						view={view}
						page={page}
						onPage={setPage}
						draw
						boxName="Area"
						boxClass="bg-black/70"
						boxes={areas[page - 1] ?? []}
						onBoxes={(boxes) => {
							clear();
							setAreas((previous) => ({ ...previous, [page - 1]: boxes }));
						}}
					/>
				</ToolPanel>
			)}
			<RunButton busy={busy} busyLabel="Redacting..." disabled={!file} icon={<EyeOff className="h-4 w-4" aria-hidden="true" />} onClick={run}>
				Redact PDF
			</RunButton>
			<ErrorNote message={error} />
			<PdfResultPanel title="Redacted PDF" result={result} />
		</ToolShell>
	);
}
