"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, FileImage, RotateCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToolDropzone, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { compareNames, moveItem, type PageOrientation, type PageSize, type Rotation } from "@/lib/pdf/heic-to-pdf";
import { Choice, ErrorNote, fileSize, PdfResultPanel, RunButton, usePdfJob } from "./pdf-parts";

interface Picture {
	id: number;
	file: File;
	url: string;
	turn: Rotation;
	/** HEIC and TIFF cannot be shown by every browser. */
	hidden?: boolean;
}

const SIZES: Record<string, PageSize> = { "A4 paper": "a4", "US Letter paper": "letter", "Same shape as the picture": "fit" };
const WAYS: Record<string, PageOrientation> = { "Follow each picture": "auto", "Always upright": "portrait", "Always sideways": "landscape" };
const MARGINS: Record<string, number> = { None: 0, "Small (5 mm)": 5, "Medium (10 mm)": 10, "Large (20 mm)": 20 };

/** Formats a PDF cannot hold are drawn on white and saved as a high-quality JPEG. */
async function redraw(file: File): Promise<Uint8Array> {
	const { sniffPhoto } = await import("@/lib/pdf/heic-to-pdf");
	if (sniffPhoto(new Uint8Array(await file.slice(0, 32).arrayBuffer())) === "heif") {
		const { encodePhoto } = await import("@/lib/pdf/heic-to-pdf-browser");
		const { jpeg } = await encodePhoto(file, { quality: 0.92, maxSide: 0 }, new AbortController().signal);
		return new Uint8Array(await jpeg.arrayBuffer());
	}
	const url = URL.createObjectURL(file);
	try {
		const image = new Image();
		image.src = url;
		await image.decode().catch(() => {
			throw new Error(`"${file.name}" is not a picture this browser can open. Save it as JPG or PNG and add it again.`);
		});
		// An SVG without a size of its own gets a sharp one.
		const wide = image.naturalWidth || 1600;
		const high = image.naturalHeight || 1600;
		const scale = file.type === "image/svg+xml" ? Math.max(1, 2000 / Math.max(wide, high)) : 1;
		const canvas = document.createElement("canvas");
		canvas.width = Math.round(wide * scale);
		canvas.height = Math.round(high * scale);
		const context = canvas.getContext("2d");
		if (!context) throw new Error(`The browser ran out of memory for "${file.name}". Close other tabs and try again.`);
		context.fillStyle = "#ffffff";
		context.fillRect(0, 0, canvas.width, canvas.height);
		context.drawImage(image, 0, 0, canvas.width, canvas.height);
		const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.93));
		if (!blob) throw new Error(`The browser ran out of memory for "${file.name}". Close other tabs and try again.`);
		return new Uint8Array(await blob.arrayBuffer());
	} finally {
		URL.revokeObjectURL(url);
	}
}

export default function ImageToPDF() {
	const { busy, error, result, clear, start } = usePdfJob();
	const [pictures, setPictures] = useState<Picture[]>([]);
	const [size, setSize] = useState("A4 paper");
	const [way, setWay] = useState("Follow each picture");
	const [margin, setMargin] = useState("None");
	const next = useRef(0);
	const live = useRef<Picture[]>([]);
	live.current = pictures;
	useEffect(
		() => () => {
			for (const { url } of live.current) URL.revokeObjectURL(url);
		},
		[],
	);

	const change = (edit: (list: Picture[]) => Picture[]) => {
		clear();
		setPictures(edit);
	};
	const add = (files: File[]) => change((list) => [...list, ...files.map((file) => ({ id: next.current++, file, url: URL.createObjectURL(file), turn: 0 as Rotation }))]);
	const drop = (picture: Picture) => {
		URL.revokeObjectURL(picture.url);
		change((list) => list.filter(({ id }) => id !== picture.id));
	};
	const setting = (set: (value: string) => void) => (value: string) => {
		clear();
		set(value);
	};

	const run = () =>
		start(async () => {
			const [{ readPicture, picturesToPdf }, { fileStem, pagesWord }] = await Promise.all([import("@/lib/pdf/image-pages"), import("@/lib/pdf/open-pdf")]);
			const pages = [];
			for (const { file, turn } of pictures) {
				const picture = await readPicture(file, redraw);
				const shown = new Image();
				shown.src = URL.createObjectURL(new Blob([picture.bytes as BlobPart]));
				await shown.decode().catch(() => {
					throw new Error(`"${file.name}" is damaged or is not a picture. Remove it from the list, or save it again and add the new copy.`);
				});
				URL.revokeObjectURL(shown.src);
				pages.push({ ...picture, extraTurn: turn });
			}
			const stem = pictures.length === 1 ? fileStem(pictures[0].file.name) : `${fileStem(pictures[0].file.name)}-and-${pictures.length - 1}-more`;
			const bytes = await picturesToPdf(pages, { pageSize: SIZES[size], orientation: WAYS[way], marginMm: MARGINS[margin] }, fileStem(pictures[0].file.name)).catch(() => {
				throw new Error("The PDF could not be made from these pictures. Try again with fewer of them.");
			});
			return { blob: new Blob([bytes as BlobPart], { type: "application/pdf" }), name: `${stem}.pdf`, summary: `${pagesWord(pages.length)}, one picture on each.` };
		}, "The pictures could not be put into a PDF.");

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle title="Pictures" />
				<ToolDropzone title={pictures.length ? "Add more pictures" : "Drop pictures here or click to choose"} subtitle="JPG, PNG, WebP, HEIC, AVIF, GIF, BMP or SVG" accept="image/*,.heic,.heif" multiple onFiles={add} />
				{pictures.length > 0 && (
					<>
						<div className="flex flex-wrap items-center justify-between gap-2 text-sm">
							<span>
								{pictures.length} {pictures.length === 1 ? "picture" : "pictures"}, one page each
							</span>
							<span className="flex gap-2">
								<Button type="button" variant="ghost" size="sm" disabled={pictures.length < 2} onClick={() => change((list) => [...list].sort((a, b) => compareNames(a.file.name, b.file.name)))}>
									Sort by name
								</Button>
								<Button
									type="button"
									variant="ghost"
									size="sm"
									onClick={() => {
										for (const { url } of pictures) URL.revokeObjectURL(url);
										change(() => []);
									}}
								>
									Remove all
								</Button>
							</span>
						</div>
						<ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
							{pictures.map((picture, index) => (
								<li key={picture.id} className="flex flex-col gap-2 rounded-(--radius-container) border border-(--color-border) p-2">
									<div className="flex h-32 items-center justify-center overflow-hidden rounded-(--radius-container) bg-(--color-background-muted)">
										{picture.hidden ? (
											<FileImage className="h-8 w-8 text-(--color-text-secondary)" aria-hidden="true" />
										) : (
											// biome-ignore lint/performance/noImgElement: object URL of the visitor's own file
											<img
												src={picture.url}
												alt=""
												className="max-h-28 max-w-full object-contain"
												style={{ transform: `rotate(${picture.turn}deg)` }}
												onError={() => setPictures((list) => list.map((entry) => (entry.id === picture.id ? { ...entry, hidden: true } : entry)))}
											/>
										)}
									</div>
									<p className="truncate text-xs" title={picture.file.name}>
										{index + 1}. {picture.file.name}
									</p>
									<p className="text-xs text-(--color-text-secondary)">{fileSize(picture.file.size)}</p>
									<div className="flex justify-between">
										<Button type="button" variant="ghost" size="sm" className="px-1.5" disabled={index === 0} onClick={() => change((list) => moveItem(list, index, index - 1))} aria-label={`Move ${picture.file.name} earlier`}>
											<ArrowUp className="h-4 w-4" aria-hidden="true" />
										</Button>
										<Button type="button" variant="ghost" size="sm" className="px-1.5" disabled={index === pictures.length - 1} onClick={() => change((list) => moveItem(list, index, index + 1))} aria-label={`Move ${picture.file.name} later`}>
											<ArrowDown className="h-4 w-4" aria-hidden="true" />
										</Button>
										<Button
											type="button"
											variant="ghost"
											size="sm"
											className="px-1.5"
											onClick={() => change((list) => list.map((entry) => (entry.id === picture.id ? { ...entry, turn: ((entry.turn + 90) % 360) as Rotation } : entry)))}
											aria-label={`Turn ${picture.file.name} right`}
										>
											<RotateCw className="h-4 w-4" aria-hidden="true" />
										</Button>
										<Button type="button" variant="ghost" size="sm" className="px-1.5" onClick={() => drop(picture)} aria-label={`Remove ${picture.file.name}`}>
											<Trash2 className="h-4 w-4" aria-hidden="true" />
										</Button>
									</div>
								</li>
							))}
						</ol>
					</>
				)}
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="Pages" />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
					<Choice id="image-size" label="Page size" value={size} options={Object.keys(SIZES)} onChange={setting(setSize)} />
					<Choice id="image-way" label="Page direction" value={way} options={Object.keys(WAYS)} onChange={setting(setWay)} hint={size === "Same shape as the picture" ? "Not used for this page size." : undefined} />
					<Choice id="image-margin" label="White edge" value={margin} options={Object.keys(MARGINS)} onChange={setting(setMargin)} />
				</div>
			</ToolPanel>
			<RunButton busy={busy} busyLabel="Making the PDF..." disabled={!pictures.length} icon={<FileImage className="h-4 w-4" aria-hidden="true" />} onClick={run}>
				Make PDF
			</RunButton>
			<ErrorNote message={error} />
			<PdfResultPanel title="Your PDF" result={result} />
		</ToolShell>
	);
}
