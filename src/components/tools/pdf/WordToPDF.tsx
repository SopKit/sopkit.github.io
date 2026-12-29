"use client";

import { useRef, useState } from "react";
import { FileText, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToolDropzone, ToolFileBar, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import type { Book, Tools } from "@/lib/epub/convert";
import type { WordDocument } from "@/lib/pdf/word-html";
import { Choice, ErrorNote, fileSize, PdfResultPanel, RunButton, usePdfJob } from "./pdf-parts";

const SAME = "As in the document";
const SIZES: Record<string, [number, number]> = { "A4 upright": [595.28, 841.89], "A4 sideways": [841.89, 595.28], "US Letter upright": [612, 792] };
const FONTS = { "With serifs, like Times": "serif", "Without serifs, like Arial": "sans" } as const;

interface Loaded {
	file: File;
	word: WordDocument;
	book: Book;
	tools: Tools;
}

export default function WordToPDF() {
	const { busy, error, result, clear, start } = usePdfJob();
	const [loaded, setLoaded] = useState<Loaded | null>(null);
	const [reading, setReading] = useState(false);
	const [size, setSize] = useState(SAME);
	const [text, setText] = useState("11");
	const [font, setFont] = useState<string>("Without serifs, like Arial");
	const turn = useRef(0);

	const open = async ([file]: File[]) => {
		if (!file) return;
		const id = ++turn.current;
		clear();
		setLoaded(null);
		setReading(true);
		try {
			const [{ readWord, WORD_CSS }, { htmlToBook }, { browserTools }] = await Promise.all([import("@/lib/pdf/word-html"), import("@/lib/pdf/html-book"), import("@/lib/epub/browser")]);
			const word = await readWord(file);
			const tools = browserTools();
			const book = await htmlToBook({ html: word.html, css: WORD_CSS, images: word.images, title: word.title, author: word.author }, tools);
			if (turn.current !== id) return;
			if (!book.words && !book.images) clear(`No text or pictures were found in "${file.name}".`);
			else setLoaded({ file, word, book, tools });
		} catch (cause) {
			if (turn.current === id) clear(cause instanceof Error ? cause.message : "The Word document could not be read.");
		} finally {
			if (turn.current === id) setReading(false);
		}
	};

	/** Hindi, Arabic, Chinese and similar text is drawn by the browser, because the built-in fonts lack those letters. */
	const drawn = Boolean(loaded && loaded.book.characters.missing > 0);
	const run = () =>
		start(async () => {
			if (!loaded) throw new Error("Choose a Word document first.");
			const { file, word, book, tools } = loaded;
			const { fileStem, pagesWord } = await import("@/lib/pdf/open-pdf");
			const [width, height] = size === SAME ? [word.page.width, word.page.height] : SIZES[size];
			const margin = Math.min(word.page.margin, width / 5);
			const family = FONTS[font as keyof typeof FONTS];
			const name = `${fileStem(file.name)}.pdf`;
			if (drawn) {
				const [{ withPictures, WORD_CSS }, { htmlToPages }] = await Promise.all([import("@/lib/pdf/word-html"), import("@/lib/pdf/html-pages")]);
				const css = `${WORD_CSS}body{font:${text}pt/1.45 ${family === "serif" ? "'Times New Roman',serif" : "Arial,sans-serif"};color:#000}p{margin:0 0 .6em}h1,h2,h3,h4{line-height:1.25;margin:.9em 0 .4em}table{border-collapse:collapse;width:100%;margin:.6em 0}td,th{border:1px solid #888;padding:.3em .5em;vertical-align:top}td p,th p{margin:0}`;
				const done = await htmlToPages(await withPictures(word), { width, height, margin }, { css, title: word.title });
				return { blob: new Blob([done.bytes as BlobPart], { type: "application/pdf" }), name, summary: `${pagesWord(done.pages)}. This document uses letters the built-in PDF fonts do not have, so each page was drawn as a picture. ${done.unsearchable ? `${done.unsearchable} words in that script cannot be searched or copied.` : ""}` };
			}
			const { documentPdf } = await import("@/lib/pdf/html-book");
			const done = await documentPdf(book, { pageWidth: width, pageHeight: height, margin, fontSize: Number(text), family, justify: false, pageNumbers: false }, tools, "SopKit Word to PDF");
			return { blob: new Blob([done.bytes as BlobPart], { type: "application/pdf" }), name, summary: `${pagesWord(done.pages)} with real text that can be selected and searched.${done.outlineEntries ? ` ${done.outlineEntries} bookmarks were made from the headings.` : ""}${done.missingImages ? ` ${done.missingImages} pictures could not be read and are missing.` : ""}` };
		}, "The document could not be converted.");
	const setting = (set: (value: string) => void) => (value: string) => {
		clear();
		set(value);
	};

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle title="Word document" />
				{loaded ? (
					<ToolFileBar className="flex flex-wrap items-center justify-between gap-2">
						<span className="min-w-0 break-words">
							{loaded.file.name} · {fileSize(loaded.file.size)} · {loaded.book.words.toLocaleString("en-US")} words
							{loaded.book.images > 0 && ` · ${loaded.book.images} ${loaded.book.images === 1 ? "picture" : "pictures"}`}
						</span>
						<Button
							type="button"
							variant="ghost"
							size="sm"
							onClick={() => {
								turn.current++;
								clear();
								setLoaded(null);
							}}
						>
							<Trash2 className="h-4 w-4" aria-hidden="true" /> Remove file
						</Button>
					</ToolFileBar>
				) : (
					<ToolDropzone title={reading ? "Reading the document..." : "Drop a Word document here or click to choose"} subtitle="One .docx file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" disabled={reading} onFiles={open} />
				)}
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="Pages" />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
					<Choice id="word-size" label="Page size" value={size} options={[SAME, ...Object.keys(SIZES)]} onChange={setting(setSize)} />
					<Choice id="word-text" label="Text size (pt)" value={text} options={["9", "10", "11", "12", "14", "16"]} onChange={setting(setText)} />
					<Choice id="word-font" label="Typeface" value={font} options={Object.keys(FONTS)} onChange={setting(setFont)} />
				</div>
				<p className="text-sm text-(--color-text-secondary)">
					Headings, lists, tables, links and pictures are carried over. Headers, footers, colors, text boxes and columns are not. For an exact copy, use File, Save As, PDF in Word itself.
				</p>
			</ToolPanel>
			<RunButton busy={busy} busyLabel="Converting..." disabled={!loaded} icon={<FileText className="h-4 w-4" aria-hidden="true" />} onClick={run}>
				Convert to PDF
			</RunButton>
			<ErrorNote message={error} />
			<PdfResultPanel title="Your PDF" result={result} />
		</ToolShell>
	);
}
