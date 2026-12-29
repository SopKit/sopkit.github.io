"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BookOpen, Download, ExternalLink, Info, Loader2, Settings2, X } from "lucide-react";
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
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { EpubError } from "@/lib/epub/archive";
import type { Book, PdfSettings, Progress as Step } from "@/lib/epub/convert";
import type { FontFamily } from "@/lib/epub/fonts";

const MM = 72 / 25.4;

const PAGES: Record<string, { label: string; width: number; height: number }> = {
	a4: { label: "A4 (210 × 297 mm)", width: 595.28, height: 841.89 },
	a5: { label: "A5 (148 × 210 mm)", width: 419.53, height: 595.28 },
	letter: { label: "US Letter (8.5 × 11 in)", width: 612, height: 792 },
	trade: { label: "6 × 9 in (paperback)", width: 432, height: 648 },
};

const MARGINS: Record<string, { label: string; mm: number }> = {
	narrow: { label: "Narrow (12 mm)", mm: 12 },
	normal: { label: "Normal (18 mm)", mm: 18 },
	wide: { label: "Wide (25 mm)", mm: 25 },
};

const SIZES = ["9", "10", "11", "12", "13", "14", "16", "18", "20"];

interface Result {
	url: string;
	fileName: string;
	size: number;
	pages: number;
	bookmarks: number;
	missingImages: number;
	/** The browser can show PDF files inside a page (most desktop browsers can). */
	embeddable: boolean;
}

const isAbort = (error: unknown) => error instanceof DOMException && error.name === "AbortError";
const count = (n: number, word: string) => `${n.toLocaleString("en-US")} ${word}${n === 1 ? "" : "s"}`;
const megabytes = (bytes: number) => (bytes < 1_000_000 ? `${Math.max(1, Math.round(bytes / 1000))} KB` : `${(bytes / 1_000_000).toFixed(1)} MB`);

/** What the reader should know before converting this book. */
function notesFor(book: Book): string[] {
	const { characters: c, info } = book;
	const notes: string[] = [];
	if (info.fixedLayout) notes.push("This is a fixed-layout book, such as a comic or picture book. Text and pictures are placed one after another, so the original page design is lost.");
	if (c.missing > 0) {
		const list = c.groups.map((g) => `${g.name} (${g.count.toLocaleString("en-US")}, for example ${g.samples})`).join("; ");
		notes.push(`${count(c.missing, "character")} will print as an empty box □ because the font does not have them: ${list}.`);
	}
	if (c.simplified > 0) {
		notes.push(`${count(c.simplified, "letter")} will lose an accent the font does not have${c.simplifiedSamples ? `, for example ${c.simplifiedSamples}` : ""}.`);
	}
	if (book.formulas > 0) notes.push(`${count(book.formulas, "formula")} will print as plain characters on one line, without fractions or roots.`);
	if (book.skippedMedia > 0) notes.push(`${count(book.skippedMedia, "audio, video or form element")} cannot be printed and will be left out.`);
	if (book.unreadable.length > 0) notes.push(`These parts are damaged or missing and will be left out: ${book.unreadable.slice(0, 5).join(", ")}${book.unreadable.length > 5 ? " and more" : ""}.`);
	if (info.toc.length === 0) notes.push("The book has no table of contents, so PDF bookmarks are made from its headings.");
	return notes;
}

export default function EpubToPdf() {
	const [book, setBook] = useState<Book | null>(null);
	const [file, setFile] = useState<{ name: string; size: number } | null>(null);
	const [pageSize, setPageSize] = useState("a4");
	const [fontSize, setFontSize] = useState("12");
	const [margin, setMargin] = useState("normal");
	const [family, setFamily] = useState<FontFamily>("serif");
	const [align, setAlign] = useState("justify");
	const [pageNumbers, setPageNumbers] = useState(true);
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

	useEffect(
		() => () => {
			controller.current?.abort();
			if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
		},
		[],
	);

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
			else if (error instanceof EpubError) setProblem(error.message);
			else if (/font|fetch|chunk|import/i.test(String(error?.message ?? ""))) {
				setProblem("A part of the converter could not be loaded. Check your connection, reload the page and try again.");
			} else setProblem("The conversion stopped unexpectedly, most likely because the browser ran out of memory. Close other tabs and try again.");
		} finally {
			if (controller.current === run) {
				controller.current = null;
				setWork(null);
			}
		}
	};

	const open = (files: File[]) => {
		const chosen = files[0];
		if (!chosen) return;
		clearResult();
		setBook(null);
		setFile({ name: chosen.name, size: chosen.size });
		void start(async (signal) => {
			setWork({ label: "Opening the book", fraction: 0 });
			const [{ openBook }, { browserTools }] = await Promise.all([import("@/lib/epub/convert"), import("@/lib/epub/browser")]);
			const bytes = new Uint8Array(await chosen.arrayBuffer());
			const opened = await openBook(bytes, browserTools(), { signal, onProgress: setWork });
			if (signal.aborted) return;
			setBook(opened);
			setStatus(`${opened.info.title || chosen.name} is open. Choose your settings, then create the PDF.`);
		}, "Cancelled. The book was not opened.");
	};

	const convert = () => {
		if (!book || !file) return;
		clearResult();
		const settings: PdfSettings = {
			pageWidth: PAGES[pageSize].width,
			pageHeight: PAGES[pageSize].height,
			margin: MARGINS[margin].mm * MM,
			fontSize: Number(fontSize),
			family,
			justify: align === "justify",
			pageNumbers,
		};
		void start(async (signal) => {
			setWork({ label: "Starting the PDF", fraction: 0 });
			const [{ bookToPdf, pdfFileName }, { browserTools }] = await Promise.all([import("@/lib/epub/convert"), import("@/lib/epub/browser")]);
			const made = await bookToPdf(book, settings, browserTools(), { signal, onProgress: setWork });
			if (signal.aborted) return;
			const blob = new Blob([made.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
			resultUrl.current = URL.createObjectURL(blob);
			setResult({
				url: resultUrl.current,
				fileName: pdfFileName(book.info.title, file.name),
				size: blob.size,
				pages: made.pages,
				bookmarks: made.outlineEntries,
				missingImages: made.missingImages,
				embeddable: navigator.pdfViewerEnabled === true && window.matchMedia("(min-width: 768px)").matches,
			});
		}, "Cancelled. The book is still open, so you can change settings and try again.");
	};

	const notes = book ? notesFor(book) : [];
	const undrawable = book ? book.characters.total > 0 && book.characters.missing / book.characters.total > 0.25 : false;
	const greekOrCyrillic = book ? book.characters.outsideStandard > 0.01 : false;
	const busy = work !== null;

	return (
		<ToolShell>
			<ToolDropzone
				title={book ? "Choose another EPUB" : "Choose an EPUB book or drop it here"}
				subtitle="EPUB 2 or EPUB 3, without DRM, up to 300 MB"
				accept=".epub,application/epub+zip"
				disabled={busy}
				onFiles={open}
				icon={<BookOpen aria-hidden="true" className="h-7 w-7 text-(--color-text-primary)" />}
				className={book ? "p-4 md:p-6" : undefined}
			/>

			{book && file && (
				<ToolPanel>
					<div className="flex items-start justify-between gap-3">
						<div className="min-w-0 space-y-1">
							<p className="break-words text-base font-semibold text-(--color-text-primary)">{book.info.title || file.name}</p>
							{book.info.authors.length > 0 && <p className="break-words text-sm text-(--color-text-secondary)">{book.info.authors.join(", ")}</p>}
							<p className="text-sm text-(--color-text-secondary)">
								{count(book.words, "word")}, {count(book.images, "picture")}, {count(book.chapters.length, "part")}, {megabytes(file.size)}
							</p>
						</div>
						<Button
							type="button"
							variant="outline"
							size="icon"
							aria-label="Close this book"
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
					<ToolField label="Page size" htmlFor="epub-pdf-size">
						<Select value={pageSize} onValueChange={choose(setPageSize)} disabled={busy}>
							<SelectTrigger id="epub-pdf-size" className="w-full h-11"><SelectValue /></SelectTrigger>
							<SelectContent>
								{Object.entries(PAGES).map(([value, p]) => (
									<SelectItem key={value} value={value}>{p.label}</SelectItem>
								))}
							</SelectContent>
						</Select>
					</ToolField>
					<ToolField label="Text size" htmlFor="epub-pdf-font-size">
						<Select value={fontSize} onValueChange={choose(setFontSize)} disabled={busy}>
							<SelectTrigger id="epub-pdf-font-size" className="w-full h-11"><SelectValue /></SelectTrigger>
							<SelectContent>
								{SIZES.map((s) => (
									<SelectItem key={s} value={s}>{`${s} pt`}</SelectItem>
								))}
							</SelectContent>
						</Select>
					</ToolField>
					<ToolField label="Margins" htmlFor="epub-pdf-margin">
						<Select value={margin} onValueChange={choose(setMargin)} disabled={busy}>
							<SelectTrigger id="epub-pdf-margin" className="w-full h-11"><SelectValue /></SelectTrigger>
							<SelectContent>
								{Object.entries(MARGINS).map(([value, m]) => (
									<SelectItem key={value} value={value}>{m.label}</SelectItem>
								))}
							</SelectContent>
						</Select>
					</ToolField>
					<ToolField
						label="Typeface"
						htmlFor="epub-pdf-family"
						hint={greekOrCyrillic ? "This book needs letters the serif font does not have, so the sans serif font is used." : undefined}
					>
						<Select value={greekOrCyrillic ? "sans" : family} onValueChange={choose<FontFamily>(setFamily)} disabled={busy || greekOrCyrillic}>
							<SelectTrigger id="epub-pdf-family" className="w-full h-11"><SelectValue /></SelectTrigger>
							<SelectContent>
								<SelectItem value="serif">Serif (Times)</SelectItem>
								<SelectItem value="sans">Sans serif (Liberation Sans)</SelectItem>
							</SelectContent>
						</Select>
					</ToolField>
					<ToolField label="Text alignment" htmlFor="epub-pdf-align">
						<Select value={align} onValueChange={choose(setAlign)} disabled={busy}>
							<SelectTrigger id="epub-pdf-align" className="w-full h-11"><SelectValue /></SelectTrigger>
							<SelectContent>
								<SelectItem value="justify">Justified (even right edge)</SelectItem>
								<SelectItem value="left">Left aligned</SelectItem>
							</SelectContent>
						</Select>
					</ToolField>
					<div className="flex min-h-11 items-center gap-3 sm:self-end">
						<Switch id="epub-pdf-numbers" checked={pageNumbers} onCheckedChange={choose(setPageNumbers)} disabled={busy} aria-label="Page numbers" />
						<Label htmlFor="epub-pdf-numbers">Page numbers</Label>
					</div>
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
						<Button type="button" size="lg" className="w-full sm:w-auto" disabled={!book || undrawable} onClick={convert}>Create PDF</Button>
					)}
					{!book && !work && !problem && (
						<p className="text-sm text-(--color-text-secondary)">Choose a book first. You can set the options now or later.</p>
					)}
					{(problem || undrawable) && (
						<p role="alert" className="text-sm text-(--color-text-error)">
							{problem ?? "Most of this book is written in characters this converter cannot draw, as listed above. It supports the Latin, Greek and Cyrillic alphabets, so no PDF can be made."}
						</p>
					)}
					<p aria-live="polite" className={status ? "text-sm text-(--color-text-secondary)" : "sr-only"}>{status}</p>
					<div aria-live="polite">
						{result && (
							<div className="space-y-3">
								<p className="break-words text-sm text-(--color-text-primary)">
									<span className="font-semibold">{result.fileName}</span> is ready: {count(result.pages, "page")}, {megabytes(result.size)}, {count(result.bookmarks, "bookmark")}.
								</p>
								{result.missingImages > 0 && (
									<p className="text-sm text-(--color-text-primary)">{count(result.missingImages, "picture")} could not be read and {result.missingImages === 1 ? "is" : "are"} missing from the PDF.</p>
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
