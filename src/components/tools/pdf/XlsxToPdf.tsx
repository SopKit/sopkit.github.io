"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, ExternalLink, FileSpreadsheet, Info, Loader2, Settings2, Table2, X } from "lucide-react";
import {
	ToolShell,
	ToolPanel,
	ToolDropzone,
	ToolField,
	ToolPreviewFrame,
	ToolSectionTitle,
	DS,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { REGIONS, regionFor } from "@/lib/spreadsheet/number-format";
import type { SheetPdf, SheetPdfOptions } from "@/lib/spreadsheet/sheet-pdf";
import type { Sheet, Workbook } from "@/lib/spreadsheet/workbook";

const MM = 72 / 25.4;

const PAPERS: Record<string, { label: string; width: number; height: number }> = {
	a4: { label: "A4 (210 × 297 mm)", width: 595.28, height: 841.89 },
	a3: { label: "A3 (297 × 420 mm)", width: 841.89, height: 1190.55 },
	letter: { label: "US Letter (8.5 × 11 in)", width: 612, height: 792 },
	legal: { label: "US Legal (8.5 × 14 in)", width: 612, height: 1008 },
	tabloid: { label: "Tabloid (11 × 17 in)", width: 792, height: 1224 },
};

const ORIENTATIONS: Record<SheetPdfOptions["orientation"], string> = {
	auto: "Automatic (landscape if wide)",
	portrait: "Portrait",
	landscape: "Landscape",
};

const FITS: Record<SheetPdfOptions["fit"], string> = {
	width: "All columns on one page",
	page: "Whole sheet on one page",
	none: "Full size, extra columns on more pages",
};

const MARGINS: Record<string, { label: string; mm: number }> = {
	narrow: { label: "Narrow (10 mm)", mm: 10 },
	normal: { label: "Normal (18 mm)", mm: 18 },
};

interface Result extends Omit<SheetPdf, "bytes"> {
	url: string;
	fileName: string;
	size: number;
	/** The browser can show PDF files inside a page (most desktop browsers can). */
	embeddable: boolean;
}

interface Step {
	label: string;
	fraction: number;
}

const isAbort = (error: unknown) => error instanceof DOMException && error.name === "AbortError";
const count = (n: number, word: string) => `${n.toLocaleString("en-US")} ${word}${n === 1 ? "" : "s"}`;
const megabytes = (bytes: number) => (bytes < 1_000_000 ? `${Math.max(1, Math.round(bytes / 1000))} KB` : `${(bytes / 1_000_000).toFixed(1)} MB`);
const names = (list: string[]) => (list.length < 4 ? list.join(", ") : `${list.slice(0, 3).join(", ")} and ${list.length - 3} more`);

function* cellTexts(sheets: Sheet[]): Generator<string> {
	for (const sheet of sheets) for (const row of sheet.rows) for (const { value } of row.cells) if (typeof value === "string") yield value;
}

function sizeOf(sheet: Sheet): string {
	return sheet.rowCount === 0 ? "empty" : `${count(sheet.rowCount, "row")}, ${count(sheet.columnCount, "column")}`;
}

/** What will be missing from the PDF, known as soon as the workbook is open. */
function notesFor(book: Workbook, chosen: Set<number>): string[] {
	const sheets = book.sheets.filter((_, i) => chosen.has(i));
	const notes: string[] = [];
	const drawn = sheets.filter((s) => s.drawings).map((s) => s.name);
	if (drawn.length > 0) notes.push(`Charts, pictures and shapes will be left out: ${names(drawn)}.`);
	const unsolved = sheets.reduce((sum, s) => sum + s.unsolved, 0);
	if (unsolved > 0) {
		notes.push(
			`${count(unsolved, "formula")} ${unsolved === 1 ? "was" : "were"} saved without a result, so ${unsolved === 1 ? "that cell" : "those cells"} will print empty. Open the workbook in Excel, save it, and choose it again.`,
		);
	}
	return notes;
}

/** What the finished PDF looks like, and what the reader should check. */
function warningsFor(result: Result): string[] {
	const list: string[] = [];
	const tiny = result.sheets.filter((s) => s.textSize < 6);
	if (tiny.length > 0) {
		list.push(`The text on ${names(tiny.map((s) => s.name))} is very small on paper. Choose A3 paper, or "${FITS.none}", to make it larger.`);
	}
	if (result.pictureCells > 0) {
		list.push(
			`${count(result.pictureCells, "cell")} ${result.pictureCells === 1 ? "contains" : "contain"} characters the PDF font does not have: ${result.scripts.join("; ")}. ${result.pictureCells === 1 ? "It was" : "They were"} drawn as pictures with the fonts of this device: they print correctly, but cannot be selected or searched.`,
		);
	}
	const hidden = result.sheets.filter((s) => s.hiddenRows + s.hiddenColumns > 0);
	if (hidden.length > 0) {
		const rows = hidden.reduce((sum, s) => sum + s.hiddenRows, 0);
		const columns = hidden.reduce((sum, s) => sum + s.hiddenColumns, 0);
		list.push(`Left out because the workbook hides them: ${[rows > 0 && count(rows, "row"), columns > 0 && count(columns, "column")].filter(Boolean).join(" and ")}.`);
	}
	if (result.empty.length > 0) list.push(`Skipped because nothing is on them: ${names(result.empty)}.`);
	return list;
}

interface Choice<T extends string> {
	id: string;
	label: string;
	value: T;
	options: [T, string][];
	onChange: (value: T) => void;
	disabled: boolean;
	hint?: string;
}

function Choose<T extends string>({ id, label, value, options, onChange, disabled, hint }: Choice<T>) {
	return (
		<ToolField label={label} htmlFor={id} hint={hint}>
			<Select value={value} onValueChange={(next: string) => onChange(next as T)} disabled={disabled}>
				<SelectTrigger id={id} className="w-full h-11"><SelectValue /></SelectTrigger>
				<SelectContent>
					{options.map(([key, text]) => (
						<SelectItem key={key} value={key}>{text}</SelectItem>
					))}
				</SelectContent>
			</Select>
		</ToolField>
	);
}

export default function XlsxToPdf() {
	const [book, setBook] = useState<Workbook | null>(null);
	const [file, setFile] = useState<{ name: string; size: number } | null>(null);
	const [chosen, setChosen] = useState<Set<number>>(new Set());
	const [paper, setPaper] = useState("a4");
	const [orientation, setOrientation] = useState<SheetPdfOptions["orientation"]>("auto");
	const [fit, setFit] = useState<SheetPdfOptions["fit"]>("width");
	const [margin, setMargin] = useState("narrow");
	const [region, setRegion] = useState("us");
	const [gridLines, setGridLines] = useState(true);
	const [colours, setColours] = useState(true);
	const [repeatTitles, setRepeatTitles] = useState(true);
	const [footer, setFooter] = useState(true);
	const [includeHidden, setIncludeHidden] = useState(false);
	const [work, setWork] = useState<Step | null>(null);
	const [problem, setProblem] = useState<string | null>(null);
	const [status, setStatus] = useState("");
	const [result, setResult] = useState<Result | null>(null);

	const controller = useRef<AbortController | null>(null);
	const resultUrl = useRef<string | null>(null);

	const clearResult = useCallback(() => {
		if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
		resultUrl.current = null;
		setResult(null);
		setStatus("");
	}, []);

	useEffect(() => {
		setRegion(regionFor(navigator.language || "en-US").id);
		return () => {
			controller.current?.abort();
			if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
		};
	}, []);

	/** Applies a setting. A finished file no longer matches it, so that is dropped. */
	const choose = <T,>(set: (value: T) => void) => (value: T) => {
		clearResult();
		set(value);
	};

	/** Runs one cancellable job and turns its errors into messages. */
	const start = async (job: (signal: AbortSignal) => Promise<void>, cancelled: string) => {
		controller.current?.abort();
		const run = new AbortController();
		controller.current = run;
		setProblem(null);
		setStatus("");
		try {
			await job(run.signal);
		} catch (error) {
			if (controller.current !== run) return;
			if (isAbort(error)) setStatus(cancelled);
			else if (error?.name === "WorkbookError") setProblem(error.message);
			else if (/font|fetch|chunk|import/i.test(String(error?.message ?? ""))) {
				setProblem("A part of the converter could not be loaded. Check your connection, reload the page and try again.");
			} else setProblem("The conversion stopped unexpectedly, most likely because the browser ran out of memory. Close other tabs, or choose fewer sheets, and try again.");
		} finally {
			if (controller.current === run) {
				controller.current = null;
				setWork(null);
			}
		}
	};

	const open = (files: File[]) => {
		const next = files[0];
		if (!next) return;
		clearResult();
		setBook(null);
		setFile({ name: next.name, size: next.size });
		void start(async (signal) => {
			setWork({ label: "Reading the workbook", fraction: 0.1 });
			const { readWorkbook } = await import("@/lib/spreadsheet/workbook");
			const opened = await readWorkbook(new Uint8Array(await next.arrayBuffer()), signal);
			if (signal.aborted) return;
			const visible = opened.sheets.flatMap((sheet, i) => (sheet.hidden ? [] : [i]));
			const filled = visible.filter((i) => opened.sheets[i].rowCount > 0);
			setBook(opened);
			setChosen(new Set(filled.length > 0 ? filled : visible));
			setStatus(`${next.name} is open with ${count(opened.sheets.length, "sheet")}. Check the settings, then create the PDF.`);
		}, "Cancelled. The workbook was not opened.");
	};

	const convert = () => {
		if (!book || !file) return;
		clearResult();
		const options: SheetPdfOptions = {
			pageWidth: PAPERS[paper].width,
			pageHeight: PAPERS[paper].height,
			margin: MARGINS[margin].mm * MM,
			orientation,
			fit,
			region: REGIONS.find((r) => r.id === region),
			gridLines,
			colours,
			repeatTitles,
			includeHidden,
			footer,
		};
		void start(async (signal) => {
			setWork({ label: "Starting the PDF", fraction: 0 });
			const [{ sheetsToPdf }, { canvasPainter }, { loadFontsFor }] = await Promise.all([
				import("@/lib/spreadsheet/sheet-pdf"),
				import("@/lib/spreadsheet/text-painter"),
				import("@/lib/epub/browser"),
			]);
			const title = file.name.replace(/\.[^.]+$/, "") || "workbook";
			const sheets = book.sheets.filter((_, i) => chosen.has(i));
			const { bytes, ...made } = await sheetsToPdf(book, sheets, options, await loadFontsFor(cellTexts(sheets)), canvasPainter(), title, { signal, onProgress: setWork });
			if (signal.aborted) return;
			const blob = new Blob([bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
			resultUrl.current = URL.createObjectURL(blob);
			setResult({
				...made,
				url: resultUrl.current,
				fileName: `${title}.pdf`,
				size: blob.size,
				embeddable: navigator.pdfViewerEnabled === true && window.matchMedia("(min-width: 768px)").matches,
			});
		}, "Cancelled. The workbook is still open, so you can change settings and try again.");
	};

	const busy = work !== null;
	const notes = book ? notesFor(book, chosen) : [];
	const warnings = result ? warningsFor(result) : [];
	const toggles: [string, string, boolean, (value: boolean) => void][] = [
		["xlsx-pdf-grid", "Grid lines around cells", gridLines, setGridLines],
		["xlsx-pdf-colours", "Cell and text colours", colours, setColours],
		["xlsx-pdf-titles", "Repeat the heading row on every page", repeatTitles, setRepeatTitles],
		["xlsx-pdf-footer", "Sheet name and page numbers", footer, setFooter],
		["xlsx-pdf-hidden", "Include hidden rows and columns", includeHidden, setIncludeHidden],
	];

	return (
		<ToolShell>
			<ToolDropzone
				title={book ? "Choose another workbook" : "Choose an Excel workbook or drop it here"}
				subtitle="XLSX or XLSM, without a password, up to 100 MB"
				accept=".xlsx,.xlsm,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
				disabled={busy}
				onFiles={open}
				icon={<FileSpreadsheet aria-hidden="true" className="h-7 w-7 text-(--color-text-primary)" />}
				className={book ? "p-4 md:p-6" : undefined}
			/>

			{book && file && (
				<ToolPanel>
					<div className="flex items-start justify-between gap-3">
						<ToolSectionTitle icon={<Table2 className="h-4 w-4" aria-hidden="true" />} title="Sheets to print" subtitle={`${file.name}, ${megabytes(file.size)}`} />
						<Button
							type="button"
							variant="outline"
							size="icon"
							aria-label="Close this workbook"
							disabled={busy}
							onClick={() => {
								clearResult();
								setBook(null);
								setFile(null);
								setProblem(null);
							}}
						>
							<X aria-hidden="true" className="h-4 w-4" />
						</Button>
					</div>
					<ul className="max-h-72 space-y-1 overflow-y-auto">
						{book.sheets.map((sheet, i) => (
							// Sheet names are unique in a workbook.
							<li key={sheet.name}>
								<div className="flex min-h-11 items-center gap-3 px-2">
									<Checkbox
										id={`print-sheet-${i}`}
										checked={chosen.has(i)}
										disabled={busy}
										onCheckedChange={(on) => {
											clearResult();
											const next = new Set(chosen);
											if (on) next.add(i);
											else next.delete(i);
											setChosen(next);
										}}
									/>
									<label htmlFor={`print-sheet-${i}`} className="min-w-0 flex-1 cursor-pointer break-words py-2 text-sm text-(--color-text-primary)">
										<span className="font-medium">{sheet.name}</span>{" "}
										<span className="text-(--color-text-secondary)">({sizeOf(sheet)}{sheet.hidden ? ", hidden sheet" : ""})</span>
									</label>
								</div>
							</li>
						))}
					</ul>
					{notes.length > 0 && (
						<div className={cn(DS.panel.divider, "space-y-2")} role="note">
							<p className="flex items-center gap-2 text-sm font-semibold text-(--color-text-primary)">
								<Info aria-hidden="true" className="h-4 w-4 shrink-0" /> Before you convert
							</p>
							<ul className="list-disc space-y-1.5 pl-6 text-sm text-(--color-text-primary)">
								{notes.map((note) => (
									<li key={note} className="break-words">{note}</li>
								))}
							</ul>
						</div>
					)}
				</ToolPanel>
			)}

			<ToolPanel>
				<ToolSectionTitle icon={<Settings2 className="h-4 w-4" aria-hidden="true" />} title="PDF settings" />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<Choose id="xlsx-pdf-fit" label="Scaling" value={fit} options={Object.entries(FITS) as [SheetPdfOptions["fit"], string][]} onChange={choose<SheetPdfOptions["fit"]>(setFit)} disabled={busy} />
					<Choose id="xlsx-pdf-orientation" label="Orientation" value={orientation} options={Object.entries(ORIENTATIONS) as [SheetPdfOptions["orientation"], string][]} onChange={choose<SheetPdfOptions["orientation"]>(setOrientation)} disabled={busy} />
					<Choose id="xlsx-pdf-paper" label="Paper size" value={paper} options={Object.entries(PAPERS).map(([key, p]) => [key, p.label])} onChange={choose(setPaper)} disabled={busy} />
					<Choose id="xlsx-pdf-margin" label="Margins" value={margin} options={Object.entries(MARGINS).map(([key, m]) => [key, m.label])} onChange={choose(setMargin)} disabled={busy} />
					<div className="sm:col-span-2">
						<Choose
							id="xlsx-pdf-region"
							label="Short dates and digit grouping"
							value={region}
							options={REGIONS.map((r) => [r.id, r.label])}
							onChange={choose(setRegion)}
							disabled={busy}
							hint="Excel takes these from your computer, not from the file. Other cell formats are read from the workbook."
						/>
					</div>
				</div>
				<div className="grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2">
					{toggles.map(([id, label, value, set]) => (
						<div key={id} className="flex min-h-11 items-center gap-3">
							<Switch id={id} checked={value} onCheckedChange={choose(set)} disabled={busy} aria-label={label} />
							<Label htmlFor={id}>{label}</Label>
						</div>
					))}
				</div>

				<div className={cn(DS.panel.divider, "space-y-4")}>
					{work ? (
						<div className="space-y-2">
							<p className="flex items-center gap-2 text-sm text-(--color-text-primary)">
								<Loader2 aria-hidden="true" className="h-4 w-4 shrink-0 motion-safe:animate-spin" /> {work.label}
							</p>
							<Progress value={Math.round(work.fraction * 100)} max={100} aria-label="Conversion progress" />
							<Button type="button" variant="outline" onClick={() => controller.current?.abort()}>Cancel</Button>
						</div>
					) : result ? null : (
						<Button type="button" size="lg" className="w-full sm:w-auto" disabled={!book || chosen.size === 0} onClick={convert}>Create PDF</Button>
					)}
					{!work && !problem && (!book || chosen.size === 0) && (
						<p className="text-sm text-(--color-text-secondary)">{book ? "Tick at least one sheet." : "Choose a workbook first. You can set the options now or later."}</p>
					)}
					{problem && <p role="alert" className="text-sm text-(--color-text-error)">{problem}</p>}
					<p aria-live="polite" className={status ? "text-sm text-(--color-text-secondary)" : "sr-only"}>{status}</p>
					<div aria-live="polite">
						{result && (
							<div className="space-y-3">
								<p className="break-words text-sm text-(--color-text-primary)">
									<span className="font-semibold">{result.fileName}</span> is ready: {count(result.pages, "page")}, {megabytes(result.size)}.
								</p>
								<ul className="space-y-1 text-sm text-(--color-text-secondary)">
									{result.sheets.slice(0, 12).map((s) => (
										<li key={s.name} className="break-words">
											{s.name}: {count(s.pages, "page")}, {s.landscape ? "landscape" : "portrait"}, {s.scale > 0.995 ? "full size" : `shrunk to ${Math.max(1, Math.round(s.scale * 100))}%`} (text about {s.textSize.toFixed(s.textSize < 10 ? 1 : 0)} pt)
										</li>
									))}
									{result.sheets.length > 12 && <li>and {result.sheets.length - 12} more sheets</li>}
								</ul>
								{warnings.length > 0 && (
									<ul className="list-disc space-y-1.5 pl-6 text-sm text-(--color-text-primary)">
										{warnings.map((warning) => (
											<li key={warning} className="break-words">{warning}</li>
										))}
									</ul>
								)}
								<div className="flex flex-col gap-3 sm:flex-row">
									<Button asChild size="lg" className="w-full sm:w-auto">
										<a href={result.url} download={result.fileName}>
											<Download aria-hidden="true" className="h-4 w-4" /> Download PDF
										</a>
									</Button>
									<Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
										<a href={result.url} target="_blank" rel="noopener">
											<ExternalLink aria-hidden="true" className="h-4 w-4" /> Open in a new tab
										</a>
									</Button>
								</div>
							</div>
						)}
					</div>
				</div>
			</ToolPanel>

			{result?.embeddable && (
				<ToolPanel>
					<ToolSectionTitle title="Preview" subtitle="Shown by your browser's own PDF viewer. Change a setting above to make a new version." />
					<ToolPreviewFrame className="p-0">
						<iframe src={result.url} title={`Preview of ${result.fileName}`} className="block h-[70vh] min-h-96 w-full border-0" />
					</ToolPreviewFrame>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
