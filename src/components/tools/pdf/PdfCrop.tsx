"use client";

import { useState } from "react";
import { Crop, Maximize2, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { loadEngineTool } from "@/lib/engines/engine-loader";
import type { EngineOutputItem } from "@/lib/engines/types";
import { ErrorNote, PdfFilePanel, PdfResultPanel, RunButton, usePdfFile, usePdfJob } from "./pdf-parts";
import PdfStage, { type StageBox } from "./PdfStage";
import { drawPage, usePdfView } from "./usePdfView";

const MM = 72 / 25.4;
const SIDES = ["left", "top", "right", "bottom"] as const;
type Side = (typeof SIDES)[number];
const NONE: Record<Side, string> = { left: "0", top: "0", right: "0", bottom: "0" };

/** Distance from each edge of the picture to the first pixel that is not nearly white. */
function whiteMargins(canvas: HTMLCanvasElement): Record<Side, number> | null {
	const { width, height } = canvas;
	const pixels = canvas.getContext("2d")?.getImageData(0, 0, width, height).data;
	if (!pixels) return null;
	let [left, right, top, bottom] = [width, -1, height, -1];
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			const i = (y * width + x) * 4;
			if (Math.min(pixels[i], pixels[i + 1], pixels[i + 2]) >= 245) continue;
			left = Math.min(left, x);
			right = Math.max(right, x);
			top = Math.min(top, y);
			bottom = Math.max(bottom, y);
		}
	}
	return right < 0 ? null : { left: left / width, top: top / height, right: 1 - (right + 1) / width, bottom: 1 - (bottom + 1) / height };
}

export default function PdfCrop() {
	const { busy, error, result, clear, start } = usePdfJob();
	const { file, pageCount, refused, choose, remove } = usePdfFile(clear);
	const { view } = usePdfView(pageCount ? file : null);
	const [page, setPage] = useState(1);
	const [size, setSize] = useState({ width: 595, height: 842 });
	const [margins, setMargins] = useState(NONE);
	const [each, setEach] = useState(false);
	const [pages, setPages] = useState("");
	const points = Object.fromEntries(SIDES.map((side) => [side, Math.max(0, (Number(margins[side]) || 0) * MM)])) as Record<Side, number>;
	const cutting = !each && SIDES.some((side) => points[side] >= 0.1);
	const box = { x: points.left, y: points.top, width: Math.max(4, size.width - points.left - points.right), height: Math.max(4, size.height - points.top - points.bottom) };

	const setBox = ([next]: StageBox[]) => {
		clear();
		const show = (value: number) => String(Math.round((Math.max(0, value) / MM) * 10) / 10);
		setMargins(next ? { left: show(next.x), top: show(next.y), right: show(size.width - next.x - next.width), bottom: show(size.height - next.y - next.height) } : NONE);
	};
	const trim = async () => {
		if (!view) return;
		const found = whiteMargins(await drawPage(view, page - 1, 1000, 1400));
		if (!found) {
			clear(`Page ${page} is empty, so there is nothing to measure. Go to another page.`);
			return;
		}
		// A little air, so letters do not touch the new edge.
		const x = Math.max(0, found.left * size.width - 8);
		const y = Math.max(0, found.top * size.height - 8);
		setBox([{ x, y, width: Math.min(size.width, size.width * (1 - found.right) + 8) - x, height: Math.min(size.height, size.height * (1 - found.bottom) + 8) - y }]);
	};

	const run = () =>
		start(async () => {
			const { PdfFileError, parsePageList, pagesWord, readPdfBytes } = await import("@/lib/pdf/open-pdf");
			await readPdfBytes(file ?? undefined);
			if (!each && !cutting) throw new PdfFileError("Drag a frame over the part to keep, or type how much to cut from the edges.");
			const chosen = parsePageList(pages, pageCount);
			const engine = await loadEngineTool("pdf", "pdf-crop");
			const [output] = (await engine?.run?.({ files: [file], pages, ...points, auto: each, padding: 8 })) as EngineOutputItem[];
			return {
				blob: output.blob as Blob,
				name: output.name ?? "cropped.pdf",
				summary: `${pagesWord(chosen.length)} of ${pageCount} cropped. The parts outside the frame are hidden, not deleted: a PDF editor can bring them back.`,
				startPage: chosen[0] + 1,
			};
		}, "The PDF could not be cropped.");

	return (
		<ToolShell>
			<PdfFilePanel refused={refused}
				file={file}
				pageCount={pageCount}
				onFiles={(files) => {
					setMargins(NONE);
					setPage(1);
					choose(files);
				}}
				onRemove={remove}
			/>
			{file && view && (
				<ToolPanel>
					<ToolSectionTitle title="Part to keep" />
					<div className="flex flex-wrap items-center gap-2">
						<Button type="button" variant="outline" size="sm" onClick={trim} disabled={each}>
							<ScanLine className="h-4 w-4" aria-hidden="true" /> Trim white edges
						</Button>
						<Button type="button" variant="ghost" size="sm" onClick={() => setBox([])} disabled={each}>
							<Maximize2 className="h-4 w-4" aria-hidden="true" /> Whole page
						</Button>
					</div>
					<PdfStage
						view={view}
						page={page}
						onPage={setPage}
						onSize={setSize}
						draw={!each}
						single
						boxName="Part to keep"
						boxes={cutting ? [box] : []}
						onBoxes={setBox}
					>
						{() =>
							cutting && (
								<div
									aria-hidden="true"
									className="pointer-events-none absolute inset-0 bg-black/50"
									style={{
										clipPath: `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${[
											[box.x, box.y],
											[box.x + box.width, box.y],
											[box.x + box.width, box.y + box.height],
											[box.x, box.y + box.height],
											[box.x, box.y],
										]
											.map(([x, y]) => `${(x / size.width) * 100}% ${(y / size.height) * 100}%`)
											.join(", ")})`,
									}}
								/>
							)
						}
					</PdfStage>
				</ToolPanel>
			)}
			<ToolPanel>
				<ToolSectionTitle title="Cut from the edges" />
				<div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
					{SIDES.map((side) => (
						<ToolField
							key={side}
							label={`${side[0].toUpperCase()}${side.slice(1)} (mm)`}
							type="number"
							min="0"
							step="0.5"
							inputMode="decimal"
							disabled={each}
							value={margins[side]}
							onChange={(event) => {
								clear();
								setMargins((previous) => ({ ...previous, [side]: event.target.value }));
							}}
						/>
					))}
				</div>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<ToolField
						label="Pages to crop"
						placeholder="All pages"
						hint="For example 1, 3-5."
						value={pages}
						onChange={(event) => {
							clear();
							setPages(event.target.value);
						}}
					/>
					<div className="flex items-center gap-3 self-center text-sm">
						<Switch
							id="crop-each"
							checked={each}
							onCheckedChange={(next: boolean) => {
								clear();
								setEach(next);
							}}
						/>
						<label htmlFor="crop-each">Find the white edges on every page by itself</label>
					</div>
				</div>
			</ToolPanel>
			<RunButton busy={busy} busyLabel="Cropping..." disabled={!file} icon={<Crop className="h-4 w-4" aria-hidden="true" />} onClick={run}>
				Crop PDF
			</RunButton>
			<ErrorNote message={error} />
			<PdfResultPanel title="Cropped PDF" result={result} />
		</ToolShell>
	);
}
