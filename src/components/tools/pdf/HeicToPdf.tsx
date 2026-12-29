"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDownAZ, ArrowLeft, ArrowRight, Download, GripVertical, Images, Loader2, RotateCw, Settings2, Trash2, X } from "lucide-react";
import {
	ToolShell,
	ToolPanel,
	ToolDropzone,
	ToolField,
	ToolSectionTitle,
	DS,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import {
	buildPhotoPdf,
	compareNames,
	estimateJpegBytes,
	formatBytes,
	moveItem,
	pdfBaseName,
	uniquePdfNames,
	type PageLayout,
	type PageOrientation,
	type PageSize,
	type PhotoPage,
	type Rotation,
} from "@/lib/pdf/heic-to-pdf";
import { PhotoError, encodePhoto, zipPdfs, type EncodedPhoto, type EncodeSettings } from "@/lib/pdf/heic-to-pdf-browser";

interface Photo {
	id: number;
	file: File;
	rotation: Rotation;
	thumbUrl?: string;
	encoded?: EncodedPhoto;
	/** Settings the stored JPEG was made with. */
	key?: string;
}

interface Failure {
	id: number;
	name: string;
	reason: string;
}

interface Result {
	url: string;
	fileName: string;
	size: number;
	photos: number;
	kind: "pdf" | "zip";
}

interface Work {
	kind: "reading" | "creating";
	done: number;
	total: number;
	label: string;
}

const MARGINS = [
	{ value: "0", label: "No margin" },
	{ value: "5", label: "Small (5 mm)" },
	{ value: "10", label: "Medium (10 mm)" },
	{ value: "20", label: "Large (20 mm)" },
];

const SIDES = [
	{ value: "0", label: "Full size" },
	{ value: "3000", label: "Up to 3000 px" },
	{ value: "2000", label: "Up to 2000 px" },
	{ value: "1200", label: "Up to 1200 px" },
];

const settingsKey = (s: EncodeSettings) => `${s.quality}|${s.maxSide}`;
const isAbort = (error: unknown) => error instanceof DOMException && error.name === "AbortError";
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export default function HeicToPdf() {
	const [photos, setPhotos] = useState<Photo[]>([]);
	const [failures, setFailures] = useState<Failure[]>([]);
	const [pageSize, setPageSize] = useState<PageSize>("a4");
	const [orientation, setOrientation] = useState<PageOrientation>("auto");
	const [margin, setMargin] = useState("0");
	const [quality, setQuality] = useState(85);
	const [maxSide, setMaxSide] = useState("0");
	const [output, setOutput] = useState<"single" | "separate">("single");
	const [work, setWork] = useState<Work | null>(null);
	const [result, setResult] = useState<Result | null>(null);
	const [problem, setProblem] = useState<string | null>(null);
	const [status, setStatus] = useState("");
	const [dragId, setDragId] = useState<number | null>(null);

	const photosRef = useRef<Photo[]>([]);
	const nextId = useRef(1);
	const controller = useRef<AbortController | null>(null);
	const resultUrl = useRef<string | null>(null);
	const settings = useMemo<EncodeSettings>(() => ({ quality: quality / 100, maxSide: Number(maxSide) }), [quality, maxSide]);
	const settingsRef = useRef(settings);
	settingsRef.current = settings;

	const update = useCallback((change: (list: Photo[]) => Photo[]) => {
		photosRef.current = change(photosRef.current);
		setPhotos(photosRef.current);
	}, []);

	const clearResult = useCallback(() => {
		if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
		resultUrl.current = null;
		setResult(null);
		setProblem(null);
	}, []);

	useEffect(
		() => () => {
			controller.current?.abort();
			for (const photo of photosRef.current) if (photo.thumbUrl) URL.revokeObjectURL(photo.thumbUrl);
			if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
		},
		[],
	);

	/** Applies a setting. A finished file no longer matches it, so that is dropped. */
	const choose = <T,>(set: (value: T) => void) => (value: T) => {
		clearResult();
		set(value);
	};

	const discard = useCallback(
		(photo: Photo) => {
			if (photo.thumbUrl) URL.revokeObjectURL(photo.thumbUrl);
			update((list) => list.filter((p) => p.id !== photo.id));
		},
		[update],
	);

	/** Decodes and encodes one photo; a failure is recorded and does not stop the others. */
	const readPhoto = useCallback(
		async (photo: Photo, use: EncodeSettings, signal: AbortSignal) => {
			try {
				const encoded = await encodePhoto(photo.file, use, signal);
				if (signal.aborted) throw new DOMException("Cancelled", "AbortError");
				update((list) =>
					list.map((p) => {
						if (p.id !== photo.id) return p;
						// Samples from the larger reading give the better size estimate.
						const best = p.encoded && p.encoded.sampledPixels > encoded.sampledPixels ? p.encoded : encoded;
						return {
							...p,
							encoded: { ...encoded, samples: best.samples, sampledPixels: best.sampledPixels },
							key: settingsKey(use),
							thumbUrl: p.thumbUrl ?? URL.createObjectURL(encoded.thumbnail),
						};
					}),
				);
			} catch (error) {
				if (isAbort(error)) throw error;
				discard(photo);
				const reason = error instanceof PhotoError ? error.message : "it could not be read";
				setFailures((list) => [...list, { id: photo.id, name: photo.file.name, reason }]);
			}
		},
		[discard, update],
	);

	/** Reads waiting photos one at a time, so only one full-size picture is ever in memory. */
	const readWaiting = useCallback(async () => {
		if (controller.current) return;
		const run = new AbortController();
		controller.current = run;
		const tried = new Set<number>();
		try {
			for (;;) {
				const next = photosRef.current.find((p) => !p.encoded && !tried.has(p.id));
				if (!next) break;
				tried.add(next.id);
				const waiting = photosRef.current.filter((p) => !p.encoded && !tried.has(p.id)).length;
				setWork({ kind: "reading", done: tried.size - 1, total: tried.size + waiting, label: next.file.name });
				await readPhoto(next, settingsRef.current, run.signal);
			}
			setStatus(`${plural(photosRef.current.length, "photo")} ready.`);
		} catch (error) {
			if (!isAbort(error)) setProblem("Reading the photos stopped unexpectedly. Reload the page and try again.");
			else setStatus("Stopped. Photos without a preview are read when you create the PDF.");
		} finally {
			if (controller.current === run) {
				controller.current = null;
				setWork(null);
			}
		}
	}, [readPhoto]);

	const addFiles = useCallback(
		(files: File[]) => {
			clearResult();
			setFailures([]);
			update((list) => [...list, ...files.map((file) => ({ id: nextId.current++, file, rotation: 0 as Rotation }))]);
			void readWaiting();
		},
		[clearResult, readWaiting, update],
	);

	const move = useCallback(
		(id: number, to: number) => {
			const from = photosRef.current.findIndex((p) => p.id === id);
			if (from < 0 || from === to || to < 0 || to >= photosRef.current.length) return;
			clearResult();
			update((list) => moveItem(list, from, to));
			setStatus(`${photosRef.current[to].file.name} is now photo ${to + 1} of ${photosRef.current.length}.`);
		},
		[clearResult, update],
	);

	// Pointer events cover mouse, pen and touch; native drag and drop does not work on phones.
	useEffect(() => {
		if (dragId === null) return;
		const onMove = (event: PointerEvent) => {
			event.preventDefault();
			const edge = 60;
			if (event.clientY < edge) window.scrollBy(0, -12);
			else if (event.clientY > window.innerHeight - edge) window.scrollBy(0, 12);
			const card = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-photo-index]");
			if (card) move(dragId, Number(card.dataset.photoIndex));
		};
		const stop = () => setDragId(null);
		window.addEventListener("pointermove", onMove, { passive: false });
		window.addEventListener("pointerup", stop);
		window.addEventListener("pointercancel", stop);
		return () => {
			window.removeEventListener("pointermove", onMove);
			window.removeEventListener("pointerup", stop);
			window.removeEventListener("pointercancel", stop);
		};
	}, [dragId, move]);

	const createPdf = async () => {
		controller.current?.abort();
		clearResult();
		setFailures([]);
		const run = new AbortController();
		controller.current = run;
		const use = settingsRef.current;
		const key = settingsKey(use);
		const total = photosRef.current.length;
		try {
			for (const [i, photo] of [...photosRef.current].entries()) {
				if (photo.key === key) continue;
				setWork({ kind: "creating", done: i, total, label: photo.file.name });
				await readPhoto(photo, use, run.signal);
			}
			const ready = photosRef.current.filter((p) => p.encoded);
			if (ready.length === 0) {
				setProblem("None of the photos could be read, so there is no PDF to make.");
				return;
			}
			setWork({ kind: "creating", done: total, total, label: output === "single" ? "Writing the PDF" : "Packing the ZIP" });
			const layout: PageLayout = { pageSize, orientation, marginMm: Number(margin) };
			const created = new Date();
			const pages: PhotoPage[] = ready.map((p) => ({
				jpeg: p.encoded.jpeg,
				width: p.encoded.width,
				height: p.encoded.height,
				rotation: p.rotation,
			}));
			let blob: Blob;
			let fileName: string;
			if (output === "single" || ready.length === 1) {
				const title = ready.length === 1 ? pdfBaseName(ready[0].file.name) : "Photos";
				blob = buildPhotoPdf(pages, layout, { title, created });
				fileName = ready.length === 1 ? `${title}.pdf` : "photos.pdf";
			} else {
				const names = uniquePdfNames(ready.map((p) => p.file.name));
				const files = pages.map((page, i) => ({
					name: names[i],
					pdf: buildPhotoPdf([page], layout, { title: names[i].replace(/\.pdf$/, ""), created }),
				}));
				blob = await zipPdfs(files, run.signal, () => undefined);
				fileName = "photos-pdf.zip";
			}
			if (run.signal.aborted) throw new DOMException("Cancelled", "AbortError");
			resultUrl.current = URL.createObjectURL(blob);
			setResult({
				url: resultUrl.current,
				fileName,
				size: blob.size,
				photos: ready.length,
				kind: fileName.endsWith(".zip") ? "zip" : "pdf",
			});
			setStatus("");
		} catch (error) {
			if (isAbort(error)) setStatus("Cancelled. Your photos and their order are still here.");
			else setProblem("The file could not be built, most likely because the browser ran out of memory. Try fewer photos or a smaller photo size.");
		} finally {
			if (controller.current === run) {
				controller.current = null;
				setWork(null);
			}
		}
	};

	const estimate = useMemo(() => {
		const key = settingsKey(settings);
		let bytes = 0;
		let unread = 0;
		for (const { encoded, key: madeWith } of photos) {
			if (!encoded) unread++;
			else if (madeWith === key || encoded.samples.length === 0) bytes += encoded.jpeg.size;
			else {
				bytes += estimateJpegBytes(
					encoded.fullWidth,
					encoded.fullHeight,
					settings.quality,
					settings.maxSide,
					encoded.samples,
					encoded.sampledPixels,
				);
			}
		}
		return { bytes, unread };
	}, [photos, settings]);

	const creating = work?.kind === "creating";
	const reducedNames = photos.filter((p) => p.encoded?.reduced).map((p) => p.file.name);

	return (
		<ToolShell>
			<ToolDropzone
				title={photos.length === 0 ? "Choose HEIC photos or drop them here" : "Add more photos"}
				subtitle="HEIC and HEIF, plus JPG and PNG. Pick as many as you like."
				accept=".heic,.heif,.hif,.jpg,.jpeg,.png,image/heic,image/heif,image/jpeg,image/png"
				multiple
				disabled={creating}
				onFiles={addFiles}
				icon={<Images aria-hidden="true" className="h-7 w-7 text-(--color-text-primary)" />}
				className={photos.length > 0 ? "p-4 md:p-6" : undefined}
			/>

			{failures.length > 0 && (
				<ToolPanel role="alert">
					<ToolSectionTitle title={`${plural(failures.length, "file")} left out`} />
					<ul className="space-y-1.5 text-sm text-(--color-text-primary)">
						{failures.map((f) => (
							<li key={f.id} className="break-words">
								<span className="font-semibold">{f.name}</span>: {f.reason}.
							</li>
						))}
					</ul>
				</ToolPanel>
			)}

			{photos.length > 0 && (
				<ToolPanel>
					<div className="flex flex-wrap items-start justify-between gap-3">
						<ToolSectionTitle
							title={`${plural(photos.length, "photo")}, in page order`}
							subtitle="Drag a photo by its handle, or use the arrow buttons."
						/>
						<div className="flex flex-wrap gap-2">
							<Button
								type="button"
								variant="outline"
								size="sm"
								disabled={creating || photos.length < 2}
								onClick={() => {
									clearResult();
									update((list) => [...list].sort((a, b) => compareNames(a.file.name, b.file.name)));
									setStatus("Photos are now in name order.");
								}}
							>
								<ArrowDownAZ aria-hidden="true" className="h-4 w-4" /> Sort by name
							</Button>
							<Button
								type="button"
								variant="outline"
								size="sm"
								disabled={creating}
								onClick={() => {
									controller.current?.abort();
									clearResult();
									for (const photo of photosRef.current) if (photo.thumbUrl) URL.revokeObjectURL(photo.thumbUrl);
									update(() => []);
									setFailures([]);
									setStatus("All photos removed.");
								}}
							>
								<Trash2 aria-hidden="true" className="h-4 w-4" /> Remove all
							</Button>
						</div>
					</div>

					<ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
						{photos.map((photo, i) => {
							const name = photo.file.name;
							return (
								<li
									key={photo.id}
									data-photo-index={i}
									className={cn(
										"min-w-0 border bg-(--color-background-card) rounded-(--radius-container) overflow-hidden",
										dragId === photo.id ? "border-(--color-accent) opacity-70" : "border-(--color-border)",
									)}
								>
									<div
										className="relative aspect-square bg-(--color-background-muted) flex items-center justify-center select-none"
										onPointerDown={(event) => {
											if (event.pointerType === "mouse" && event.button === 0 && !creating) {
												event.preventDefault();
												setDragId(photo.id);
											}
										}}
									>
										{photo.thumbUrl ? (
											// eslint-disable-next-line @next/next/no-img-element
											<img
												src={photo.thumbUrl}
												alt={`Preview of ${name}`}
												draggable={false}
												className="h-full w-full object-contain motion-safe:transition-transform"
												style={{ transform: `rotate(${photo.rotation}deg)` }}
											/>
										) : (
											<span className="px-2 text-center text-xs text-(--color-text-secondary)">
												{work?.kind === "reading" && work.label === name ? "Reading…" : "Waiting"}
											</span>
										)}
										<span className="absolute bottom-1.5 left-1.5 min-w-6 px-1.5 py-0.5 text-center text-xs font-semibold bg-(--color-background-card) text-(--color-text-primary) border border-(--color-border) rounded-full">
											{i + 1}
										</span>
										<span
											className="absolute left-1.5 top-1.5 flex h-9 w-9 cursor-grab touch-none items-center justify-center bg-(--color-background-card) text-(--color-text-primary) border border-(--color-border) rounded-full"
											title="Drag to move"
											onPointerDown={(event) => {
												if (creating) return;
												event.preventDefault();
												event.stopPropagation();
												setDragId(photo.id);
											}}
										>
											<GripVertical aria-hidden="true" className="h-4 w-4" />
										</span>
										<span className="absolute right-1.5 top-1.5 bg-(--color-background-card) rounded-(--radius-element)" onPointerDown={(event) => event.stopPropagation()}>
											<Button
												type="button"
												variant="outline"
												size="icon"
												aria-label={`Remove ${name}`}
												disabled={creating}
												onClick={() => {
													clearResult();
													discard(photo);
													setStatus(`${name} removed.`);
												}}
											>
												<X aria-hidden="true" className="h-4 w-4" />
											</Button>
										</span>
									</div>
									<div className="space-y-2 p-2">
										<p className="truncate text-xs text-(--color-text-primary)" title={name}>
											{name}
										</p>
										<div className="flex items-center justify-between gap-1">
											<Button type="button" variant="outline" size="icon" aria-label={`Move ${name} earlier`} disabled={creating || i === 0} onClick={() => move(photo.id, i - 1)}>
												<ArrowLeft aria-hidden="true" className="h-4 w-4" />
											</Button>
											<Button
												type="button"
												variant="outline"
												size="icon"
												aria-label={`Rotate ${name} right`}
												disabled={creating}
												onClick={() => {
													clearResult();
													const rotation = ((photo.rotation + 90) % 360) as Rotation;
													update((list) => list.map((p) => (p.id === photo.id ? { ...p, rotation } : p)));
													setStatus(`${name} turned to ${rotation} degrees.`);
												}}
											>
												<RotateCw aria-hidden="true" className="h-4 w-4" />
											</Button>
											<Button type="button" variant="outline" size="icon" aria-label={`Move ${name} later`} disabled={creating || i === photos.length - 1} onClick={() => move(photo.id, i + 1)}>
												<ArrowRight aria-hidden="true" className="h-4 w-4" />
											</Button>
										</div>
									</div>
								</li>
							);
						})}
					</ol>
				</ToolPanel>
			)}

			<ToolPanel>
				<ToolSectionTitle icon={<Settings2 className="h-4 w-4" aria-hidden="true" />} title="PDF settings" />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<ToolField label="Page size" htmlFor="heic-pdf-size">
						<Select value={pageSize} onValueChange={choose<PageSize>(setPageSize)} disabled={creating}>
							<SelectTrigger id="heic-pdf-size" className="w-full h-11"><SelectValue /></SelectTrigger>
							<SelectContent>
								<SelectItem value="a4">A4 (210 × 297 mm)</SelectItem>
								<SelectItem value="letter">US Letter (8.5 × 11 in)</SelectItem>
								<SelectItem value="fit">Fit to photo (no white bars)</SelectItem>
							</SelectContent>
						</Select>
					</ToolField>
					<ToolField label="Orientation" htmlFor="heic-pdf-orientation" hint={pageSize === "fit" ? "The page takes the shape of each photo." : undefined}>
						<Select value={orientation} onValueChange={choose<PageOrientation>(setOrientation)} disabled={creating || pageSize === "fit"}>
							<SelectTrigger id="heic-pdf-orientation" className="w-full h-11"><SelectValue /></SelectTrigger>
							<SelectContent>
								<SelectItem value="auto">Auto (match each photo)</SelectItem>
								<SelectItem value="portrait">Portrait</SelectItem>
								<SelectItem value="landscape">Landscape</SelectItem>
							</SelectContent>
						</Select>
					</ToolField>
					<ToolField label="Margin" htmlFor="heic-pdf-margin">
						<Select value={margin} onValueChange={choose(setMargin)} disabled={creating}>
							<SelectTrigger id="heic-pdf-margin" className="w-full h-11"><SelectValue /></SelectTrigger>
							<SelectContent>
								{MARGINS.map((m) => (
									<SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
								))}
							</SelectContent>
						</Select>
					</ToolField>
					<ToolField label="Save as" htmlFor="heic-pdf-output">
						<Select value={output} onValueChange={choose<"single" | "separate">(setOutput)} disabled={creating}>
							<SelectTrigger id="heic-pdf-output" className="w-full h-11"><SelectValue /></SelectTrigger>
							<SelectContent>
								<SelectItem value="single">One PDF with every photo</SelectItem>
								<SelectItem value="separate">One PDF per photo (ZIP)</SelectItem>
							</SelectContent>
						</Select>
					</ToolField>
					<ToolField label="Photo size" htmlFor="heic-pdf-side" hint="Limits the longest side of each photo.">
						<Select value={maxSide} onValueChange={choose(setMaxSide)} disabled={creating}>
							<SelectTrigger id="heic-pdf-side" className="w-full h-11"><SelectValue /></SelectTrigger>
							<SelectContent>
								{SIDES.map((s) => (
									<SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
								))}
							</SelectContent>
						</Select>
					</ToolField>
					<ToolField label={`JPEG quality: ${quality}%`} htmlFor="heic-pdf-quality" hint="Lower means a smaller file with less fine detail.">
						<div className="flex min-h-11 items-center">
							<Slider aria-label="JPEG quality in percent" min={40} max={95} step={5} value={[quality]} onValueChange={([v]) => choose(setQuality)(v)} disabled={creating} />
						</div>
					</ToolField>
				</div>

				<div className={cn(DS.panel.divider, "space-y-4")}>
					{photos.length > 0 && (
						<p className="text-sm text-(--color-text-primary)">
							Expected size: <span className="font-semibold">{estimate.bytes > 0 ? `about ${formatBytes(estimate.bytes)}` : "not known yet"}</span>
							{estimate.unread > 0 && ` (${plural(estimate.unread, "photo")} not read yet)`}
						</p>
					)}
					{reducedNames.length > 0 && (
						<p className="text-sm text-(--color-text-primary)">
							This browser cannot hold these photos at full size, so they were scaled to 16 megapixels: {reducedNames.join(", ")}.
						</p>
					)}

					{work ? (
						<div className="space-y-2">
							<p className="flex items-center gap-2 text-sm text-(--color-text-primary)">
								<Loader2 aria-hidden="true" className="h-4 w-4 shrink-0 motion-safe:animate-spin" />
								<span className="min-w-0 break-words">
									{work.done < work.total ? `Photo ${work.done + 1} of ${work.total}: ${work.label}` : work.label}
								</span>
							</p>
							<Progress value={work.done} max={work.total} aria-label="Photos processed" />
							<Button type="button" variant="outline" onClick={() => controller.current?.abort()}>
								{creating ? "Cancel" : "Stop reading"}
							</Button>
						</div>
					) : result ? null : (
						<Button type="button" size="lg" className="w-full sm:w-auto" disabled={photos.length === 0} onClick={createPdf}>
							{output === "separate" && photos.length > 1 ? "Create PDFs" : "Create PDF"}
						</Button>
					)}
					{photos.length === 0 && !work && (
						<p className="text-sm text-(--color-text-secondary)">Add at least one photo first. You can set the options now or later.</p>
					)}
					{problem && (
						<p role="alert" className="text-sm text-(--color-text-error)">
							{problem}
						</p>
					)}
					<p aria-live="polite" className={status ? "text-sm text-(--color-text-secondary)" : "sr-only"}>
						{status}
					</p>
					<div aria-live="polite">
						{result && (
							<div className="space-y-3">
								<p className="text-sm text-(--color-text-primary)">
									<span className="font-semibold">{result.fileName}</span> is ready: {plural(result.photos, result.kind === "zip" ? "PDF" : "page")}, {formatBytes(result.size)}.
								</p>
								<Button asChild size="lg" className="w-full sm:w-auto">
									<a href={result.url} download={result.fileName}>
										<Download aria-hidden="true" className="h-4 w-4" /> {result.kind === "zip" ? "Download ZIP" : "Download PDF"}
									</a>
								</Button>
							</div>
						)}
					</div>
				</div>
			</ToolPanel>
		</ToolShell>
	);
}
