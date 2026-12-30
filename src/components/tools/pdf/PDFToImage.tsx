"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Images } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Choice, ErrorNote, fileSize, PdfFilePanel, RunButton, usePdfFile, usePdfJob } from "./pdf-parts";
import { usePdfView } from "./usePdfView";

const FORMATS: Record<string, { type: string; extension: string }> = {
	"JPG (small files)": { type: "image/jpeg", extension: "jpg" },
	"PNG (sharpest text)": { type: "image/png", extension: "png" },
	"WebP (smallest files)": { type: "image/webp", extension: "webp" },
};
const SIZES: Record<string, number> = { "Screen (96 DPI)": 96, "Clear (150 DPI)": 150, "Print (300 DPI)": 300 };
/** Larger pictures fail in Safari, and in every browser on phones with little memory. */
const MAX_PIXELS = 60_000_000;

interface PagePicture {
	page: number;
	name: string;
	blob: Blob;
	url: string;
	width: number;
	height: number;
}

export default function PDFToImage() {
	const { busy, error, result, clear, start } = usePdfJob();
	const { file, pageCount, refused, choose, remove } = usePdfFile(clear);
	const { view } = usePdfView(pageCount ? file : null);
	const [format, setFormat] = useState("JPG (small files)");
	const [size, setSize] = useState("Clear (150 DPI)");
	const [pages, setPages] = useState("");
	const [step, setStep] = useState("");
	const [made, setMade] = useState<PagePicture[]>([]);
	const shown = useMemo(() => (result ? made : []), [result, made]);
	useEffect(
		() => () => {
			for (const { url } of made) URL.revokeObjectURL(url);
		},
		[made],
	);
	const setting = (set: (value: string) => void) => (value: string) => {
		clear();
		set(value);
	};

	const run = () =>
		start(async () => {
			const { fileStem, parsePageList, PdfFileError } = await import("@/lib/pdf/open-pdf");
			if (!file || !view) throw new PdfFileError("Choose a PDF file first.");
			const chosen = parsePageList(pages, pageCount);
			const stem = fileStem(file.name);
			const { type, extension } = FORMATS[format];
			const digits = String(pageCount).length;
			const list: PagePicture[] = [];
			let reduced = 0;
			for (const [at, index] of chosen.entries()) {
				setStep(`Page ${at + 1} of ${chosen.length}`);
				const page = await view.getPage(index + 1);
				const natural = page.getViewport({ scale: 1 });
				const wanted = SIZES[size] / 72;
				const scale = Math.min(wanted, Math.sqrt(MAX_PIXELS / (natural.width * natural.height)));
				if (scale < wanted) reduced++;
				const viewport = page.getViewport({ scale });
				const canvas = document.createElement("canvas");
				canvas.width = Math.max(1, Math.round(viewport.width));
				canvas.height = Math.max(1, Math.round(viewport.height));
				const canvasContext = canvas.getContext("2d");
				if (!canvasContext) throw new PdfFileError("The browser ran out of memory. Choose a smaller size or fewer pages.");
				await page.render({ canvas, canvasContext, viewport }).promise;
				const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.92));
				const [width, height] = [canvas.width, canvas.height];
				canvas.width = 0;
				page.cleanup();
				if (!blob) throw new PdfFileError("The browser ran out of memory. Choose a smaller size or fewer pages.");
				if (blob.type !== type) throw new PdfFileError("This browser cannot save WebP pictures. Choose JPG or PNG.");
				list.push({ page: index + 1, name: `${stem}-page-${String(index + 1).padStart(digits, "0")}.${extension}`, blob, url: "", width, height });
			}
			for (const picture of list) picture.url = URL.createObjectURL(picture.blob);
			setMade(list);
			const total = list.reduce((sum, { blob }) => sum + blob.size, 0);
			const summary = `${list.length} ${list.length === 1 ? "picture" : "pictures"}, ${fileSize(total)} in all.${reduced ? ` ${reduced} very large ${reduced === 1 ? "page was" : "pages were"} saved at a lower DPI so that the browser could hold ${reduced === 1 ? "it" : "them"}.` : ""}`;
			if (list.length === 1) return { blob: list[0].blob, name: list[0].name, summary };
			const { zipSync } = await import("fflate");
			const files: Record<string, Uint8Array> = {};
			for (const { name, blob } of list) files[name] = new Uint8Array(await blob.arrayBuffer());
			return { blob: new Blob([zipSync(files, { level: 0 }) as BlobPart], { type: "application/zip" }), name: `${stem}-pages.zip`, summary };
		}, "The pages could not be saved as pictures.");

	return (
		<ToolShell>
			<PdfFilePanel refused={refused} file={file} pageCount={pageCount} onFiles={choose} onRemove={remove} />
			<ToolPanel>
				<ToolSectionTitle title="Pictures" />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
					<Choice id="picture-format" label="Format" value={format} options={Object.keys(FORMATS)} onChange={setting(setFormat)} />
					<Choice id="picture-size" label="Size" value={size} options={Object.keys(SIZES)} onChange={setting(setSize)} />
					<ToolField label="Pages" placeholder="All pages" hint="For example 1, 3-5." value={pages} onChange={(event) => setting(setPages)(event.target.value)} />
				</div>
			</ToolPanel>
			<RunButton busy={busy} busyLabel={`${step}...`} disabled={!file || !view} icon={<Images className="h-4 w-4" aria-hidden="true" />} onClick={run}>
				Convert to pictures
			</RunButton>
			<ErrorNote message={error} />
			<div aria-live="polite">
				{result && (
					<ToolPanel>
						<ToolSectionTitle title="Your pictures" />
						<p className="text-sm">{result.summary}</p>
						<Button asChild size="lg">
							<a href={result.url} download={result.name}>
								<Download className="h-4 w-4" aria-hidden="true" /> {shown.length > 1 ? "Download all as ZIP" : "Download picture"} ({fileSize(result.blob.size)})
							</a>
						</Button>
						<ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
							{shown.map(({ page, name, url, width, height, blob }) => (
								<li key={name} className="space-y-2 rounded-(--radius-container) border border-(--color-border) p-2 text-xs">
									<div className="flex h-36 items-center justify-center rounded-(--radius-container) bg-(--color-background-muted)">
										{/* biome-ignore lint/performance/noImgElement: object URL of a picture made on this page */}
										<img src={url} alt={`Page ${page}`} loading="lazy" className="max-h-32 max-w-full shadow-(--shadow-low)" />
									</div>
									<p className="text-(--color-text-secondary)">
										Page {page}, {width} × {height} px, {fileSize(blob.size)}
									</p>
									<Button asChild variant="outline" size="sm" className="w-full">
										<a href={url} download={name} aria-label={`Save page ${page}`}>
											Save
										</a>
									</Button>
								</li>
							))}
						</ul>
					</ToolPanel>
				)}
			</div>
		</ToolShell>
	);
}
