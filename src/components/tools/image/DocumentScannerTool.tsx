"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowDown, ArrowUp, FileDown, RotateCcw, RotateCw, ScanLine, Trash2 } from "lucide-react";
import {
	ToolDropzone,
	ToolField,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolPreviewFrame,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { decodePhoto, looksLikeImage, saveBlob } from "@/lib/image/print-render";
import { drawableSize, errorMessage, releaseDrawable } from "@/lib/image/resize-canvas";
import { cn } from "@/lib/utils";

type Point = [number, number];
type Appearance = "Color" | "Grayscale" | "Black and white";
type Paper = "Automatic" | "A4" | "US Letter";
type Output = "PDF" | "JPG" | "PNG";

const MAX_PAGES = 25;
const PREVIEW_SIDE = 1000;
/** Longest side of the photo when saving. Its diagonal stays inside the 4096 px that perspectiveCrop allows. */
const SAVE_SIDE = 3200;
const WHOLE_PHOTO: Point[] = [[0, 0], [100, 0], [100, 100], [0, 100]];
const CORNER_NAMES = ["Top left", "Top right", "Bottom right", "Bottom left"];
const TURNS = ["None", "Rotate right", "Rotate 180°", "Rotate left"];
const SELECT_CLASS =
	"block h-11 w-full rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) px-3 text-base sm:text-sm text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-(--color-accent)";

interface Page {
	id: number;
	name: string;
	/** Kept as a file and decoded again when saving, so 25 photos do not sit in memory uncompressed. */
	file: File;
	preview: HTMLCanvasElement;
	previewUrl: string;
	corners: Point[];
	found: boolean;
	/** Quarter turns clockwise. */
	turn: number;
}

const loadScanner = () => import("@/lib/engines/document-scan.js");

async function readPage(file: File, id: number): Promise<Page> {
	if (!looksLikeImage(file)) throw new Error("not an image");
	const [image, { detectCorners }] = await Promise.all([decodePhoto(file), loadScanner()]);
	try {
		const { width, height } = drawableSize(image);
		const scale = Math.min(1, PREVIEW_SIDE / Math.max(width, height));
		const preview = document.createElement("canvas");
		preview.width = Math.max(1, Math.round(width * scale));
		preview.height = Math.max(1, Math.round(height * scale));
		const ctx = preview.getContext("2d");
		if (!ctx) throw new Error("this browser could not open a drawing surface");
		ctx.fillStyle = "#ffffff";
		ctx.fillRect(0, 0, preview.width, preview.height);
		ctx.imageSmoothingQuality = "high";
		ctx.drawImage(image, 0, 0, preview.width, preview.height);
		let corners = WHOLE_PHOTO;
		let found = false;
		try {
			corners = detectCorners(preview) as Point[];
			found = true;
		} catch {
			// No clear outline: the corners start at the edges of the photo and can be dragged.
		}
		const blob = await new Promise<Blob | null>((resolve) => preview.toBlob(resolve, "image/jpeg", 0.85));
		if (!blob) throw new Error("this browser could not make a preview");
		return { id, name: file.name, file, preview, previewUrl: URL.createObjectURL(blob), corners, found, turn: 0 };
	} finally {
		releaseDrawable(image);
	}
}

/** Points per page side: A4 and Letter exactly, otherwise as wide as A4. */
async function buildPdf(scans: { bytes: Uint8Array; width: number; height: number }[], paper: Paper): Promise<Blob> {
	const { PDFDocument } = await import("pdf-lib");
	const pdf = await PDFDocument.create();
	pdf.setTitle("Scanned document");
	for (const scan of scans) {
		const image = await pdf.embedJpg(scan.bytes);
		const upright = scan.height >= scan.width;
		const [short, long] = paper === "US Letter" ? [612, 792] : [595.28, 841.89];
		const size: [number, number] =
			paper === "Automatic"
				? upright
					? [short, (short * scan.height) / scan.width]
					: [long, (long * scan.height) / scan.width]
				: upright
					? [short, long]
					: [long, short];
		pdf.addPage(size).drawImage(image, { x: 0, y: 0, width: size[0], height: size[1] });
	}
	return new Blob([(await pdf.save()) as BlobPart], { type: "application/pdf" });
}

export default function DocumentScannerTool() {
	const [pages, setPages] = useState<Page[]>([]);
	const [activeId, setActiveId] = useState<number | null>(null);
	const [appearance, setAppearance] = useState<Appearance>("Color");
	const [paper, setPaper] = useState<Paper>("Automatic");
	const [output, setOutput] = useState<Output>("PDF");
	const [busy, setBusy] = useState("");
	const [error, setError] = useState("");
	const [status, setStatus] = useState("");
	const [result, setResult] = useState<string | null>(null);
	const [resultError, setResultError] = useState("");
	const nextId = useRef(1);
	const mounted = useRef(true);
	const urls = useRef<Set<string>>(new Set());
	const frame = useRef<HTMLDivElement>(null);
	const dragging = useRef<number | null>(null);
	const helpId = useId();

	useEffect(() => {
		mounted.current = true;
		const made = urls.current;
		return () => {
			mounted.current = false;
			for (const url of made) URL.revokeObjectURL(url);
			made.clear();
		};
	}, []);

	const active = pages.find((page) => page.id === activeId) ?? null;
	const update = (id: number, change: Partial<Page>) =>
		setPages((current) => current.map((page) => (page.id === id ? { ...page, ...change } : page)));

	// Straightened preview of the open page, redrawn shortly after the last change.
	useEffect(() => {
		if (!active) {
			setResult(null);
			return;
		}
		let cancelled = false;
		let url = "";
		const timer = setTimeout(async () => {
			try {
				const { scanPhoto } = await loadScanner();
				const blob = await scanPhoto(active.preview, {
					corners: active.corners,
					paper,
					appearance,
					rotation: TURNS[active.turn],
					format: "JPG",
					limit: PREVIEW_SIDE,
				});
				if (cancelled) return;
				url = URL.createObjectURL(blob);
				setResult(url);
				setResultError("");
			} catch {
				if (!cancelled) setResultError("The corners cross each other. Drag them back so that they go around the page.");
			}
		}, 120);
		return () => {
			cancelled = true;
			clearTimeout(timer);
			if (url) setTimeout(() => URL.revokeObjectURL(url), 1000);
		};
	}, [active, appearance, paper]);

	const addFiles = async (files: File[]) => {
		setError("");
		setStatus("");
		const room = MAX_PAGES - pages.length;
		const problems: string[] = [];
		const added: Page[] = [];
		for (const [index, file] of files.slice(0, room).entries()) {
			setBusy(`Reading photo ${index + 1} of ${Math.min(files.length, room)}…`);
			try {
				const page = await readPage(file, nextId.current++);
				if (!mounted.current) {
					URL.revokeObjectURL(page.previewUrl);
					return;
				}
				urls.current.add(page.previewUrl);
				added.push(page);
			} catch (reason) {
				problems.push(`${file.name}: ${errorMessage(reason)}`);
			}
		}
		if (files.length > room) problems.push(`A document can have up to ${MAX_PAGES} pages. The rest were left out.`);
		setPages((current) => [...current, ...added]);
		if (added.length > 0) setActiveId(added[0].id);
		setError(problems.join("\n"));
		setBusy("");
	};

	const removePage = (page: Page) => {
		const index = pages.indexOf(page);
		const rest = pages.filter((other) => other !== page);
		URL.revokeObjectURL(page.previewUrl);
		urls.current.delete(page.previewUrl);
		setPages(rest);
		if (page.id === activeId) setActiveId(rest[Math.min(index, rest.length - 1)]?.id ?? null);
		setStatus("");
	};

	const movePage = (page: Page, by: number) =>
		setPages((current) => {
			const from = current.findIndex((other) => other.id === page.id);
			const next = [...current];
			next.splice(from, 1);
			next.splice(from + by, 0, current[from]);
			return next;
		});

	const setCorner = (index: number, x: number, y: number) => {
		if (!active) return;
		const clamp = (value: number) => Math.min(100, Math.max(0, value));
		update(active.id, { corners: active.corners.map((point, i) => (i === index ? [clamp(x), clamp(y)] : point)) as Point[] });
	};

	const onPointerMove = (event: React.PointerEvent) => {
		const box = frame.current?.getBoundingClientRect();
		if (dragging.current === null || !box) return;
		setCorner(dragging.current, ((event.clientX - box.left) / box.width) * 100, ((event.clientY - box.top) / box.height) * 100);
	};

	const save = async () => {
		setError("");
		setStatus("");
		const scans: { bytes: Uint8Array; blob: Blob; width: number; height: number }[] = [];
		try {
			const { scanPhoto } = await loadScanner();
			for (const [index, page] of pages.entries()) {
				setBusy(`Scanning page ${index + 1} of ${pages.length}…`);
				const image = await decodePhoto(page.file);
				try {
					const blob = (await scanPhoto(image, {
						corners: page.corners,
						paper,
						appearance,
						rotation: TURNS[page.turn],
						format: output === "PNG" ? "PNG" : "JPG",
						limit: SAVE_SIDE,
					})) as Blob;
					const size = await createImageBitmap(blob);
					scans.push({ blob, bytes: new Uint8Array(await blob.arrayBuffer()), width: size.width, height: size.height });
					size.close();
				} catch (reason) {
					throw new Error(`Page ${index + 1} (${page.name}): ${errorMessage(reason)}`);
				} finally {
					releaseDrawable(image);
				}
				if (!mounted.current) return;
			}
			const pageCount = `${scans.length} ${scans.length === 1 ? "page" : "pages"}`;
			if (output === "PDF") {
				const blob = await buildPdf(scans, paper);
				saveBlob(blob, "scan.pdf");
				setStatus(`Saved scan.pdf: ${pageCount}, ${(blob.size / 1024).toFixed(0)} KB.`);
			} else if (scans.length === 1) {
				const name = `scan.${output.toLowerCase()}`;
				saveBlob(scans[0].blob, name);
				setStatus(`Saved ${name}: ${scans[0].width} × ${scans[0].height} px.`);
			} else {
				const { zipSync } = await import("fflate");
				const entries = Object.fromEntries(
					scans.map((scan, index) => [`scan-${String(index + 1).padStart(2, "0")}.${output.toLowerCase()}`, scan.bytes]),
				);
				saveBlob(new Blob([zipSync(entries, { level: 0 }) as BlobPart], { type: "application/zip" }), "scans.zip");
				setStatus(`Saved scans.zip: ${pageCount}.`);
			}
		} catch (reason) {
			setError(errorMessage(reason));
		} finally {
			if (mounted.current) setBusy("");
		}
	};

	return (
		<ToolShell>
			<ToolPanel>
				<ToolDropzone
					title={pages.length === 0 ? "Choose photos of your pages" : "Add more pages"}
					subtitle="JPG, PNG, WebP or HEIC, up to 25 pages. On a phone you can take the photo now."
					accept="image/*,.heic,.heif"
					multiple
					disabled={busy !== ""}
					onFiles={addFiles}
					className="p-6 md:p-8"
				/>
				{error && (
					<p role="alert" className="whitespace-pre-line break-words text-sm text-(--color-text-error)">
						{error}
					</p>
				)}
			</ToolPanel>

			{active && (
				<ToolGrid>
					<ToolGridMain>
						<ToolPanel>
							<ToolSectionTitle icon={<ScanLine aria-hidden="true" className="h-4 w-4" />} title={`Page ${pages.indexOf(active) + 1} of ${pages.length}`} />
							<p id={helpId} className={cn("text-sm", active.found ? "text-(--color-text-secondary)" : "text-(--color-text-warning)")}>
								{active.found
									? "The page edges were found. Drag a corner if one is off."
									: "No clear page edges were found, so the whole photo is selected. Drag the four corners onto the page."}
							</p>
							<div className="flex justify-center">
								{/* The wrapper is exactly as large as the photo, so corner percentages map straight to it. */}
								<div ref={frame} className="relative w-fit touch-none select-none" onPointerMove={onPointerMove}>
									{/* eslint-disable-next-line @next/next/no-img-element */}
									<img src={active.previewUrl} alt={`Photo of page ${pages.indexOf(active) + 1}`} draggable={false} className="block max-h-[32rem] max-w-full" />
									<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
										<path
											fillRule="evenodd"
											fill="rgb(0 0 0 / 0.45)"
											d={`M0 0H100V100H0Z M${active.corners.map((point) => point.join(" ")).join(" L")}Z`}
										/>
										<polygon
											points={active.corners.map((point) => point.join(",")).join(" ")}
											fill="none"
											stroke="#3b82f6"
											strokeWidth={2.5}
											vectorEffect="non-scaling-stroke"
										/>
									</svg>
									{active.corners.map(([x, y], index) => (
										<button
											key={CORNER_NAMES[index]}
											type="button"
											aria-label={`${CORNER_NAMES[index]} corner. Use the arrow keys to move it.`}
											aria-describedby={helpId}
											style={{ left: `${x}%`, top: `${y}%` }}
											onPointerDown={(event) => {
												event.currentTarget.setPointerCapture(event.pointerId);
												dragging.current = index;
											}}
											onPointerUp={() => {
												dragging.current = null;
											}}
											onPointerCancel={() => {
												dragging.current = null;
											}}
											onKeyDown={(event) => {
												const step = event.shiftKey ? 2 : 0.3;
												const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
												if (!move) return;
												event.preventDefault();
												setCorner(index, x + move[0], y + move[1]);
											}}
											className="absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-grab items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-(--color-accent) active:cursor-grabbing"
										>
											<span className="h-5 w-5 rounded-full border-[3px] border-white bg-blue-500 shadow-md" />
										</button>
									))}
								</div>
							</div>
							<div className="flex flex-wrap gap-2">
								<Button size="sm" variant="outline" onClick={() => update(active.id, { turn: (active.turn + 3) % 4 })}>
									<RotateCcw aria-hidden="true" className="mr-1.5 h-4 w-4" />
									Turn left
								</Button>
								<Button size="sm" variant="outline" onClick={() => update(active.id, { turn: (active.turn + 1) % 4 })}>
									<RotateCw aria-hidden="true" className="mr-1.5 h-4 w-4" />
									Turn right
								</Button>
								<Button size="sm" variant="outline" onClick={() => update(active.id, { corners: WHOLE_PHOTO })}>
									Use the whole photo
								</Button>
							</div>
						</ToolPanel>
					</ToolGridMain>

					<ToolGridSide>
						<ToolPanel>
							<ToolSectionTitle title="Scan" />
							<ToolPreviewFrame className="flex min-h-40 items-center justify-center">
								{resultError ? (
									<p role="alert" className="text-sm text-(--color-text-error)">
										{resultError}
									</p>
								) : (
									result && (
										// eslint-disable-next-line @next/next/no-img-element
										<img src={result} alt={`Straightened page ${pages.indexOf(active) + 1}`} className="max-h-72 max-w-full border border-(--color-border)" />
									)
								)}
							</ToolPreviewFrame>
							<ToolField label="Look">
								<select value={appearance} onChange={(event) => setAppearance(event.target.value as Appearance)} className={SELECT_CLASS}>
									<option value="Color">Color, as photographed</option>
									<option value="Grayscale">Grayscale</option>
									<option value="Black and white">Black and white, removes shadows</option>
								</select>
							</ToolField>
							<ToolField label="Paper shape">
								<select value={paper} onChange={(event) => setPaper(event.target.value as Paper)} className={SELECT_CLASS}>
									<option value="Automatic">Automatic, from the corners</option>
									<option value="A4">A4, 210 × 297 mm</option>
									<option value="US Letter">US Letter, 8.5 × 11 in</option>
								</select>
							</ToolField>
							<ToolField label="Save as">
								<select value={output} onChange={(event) => setOutput(event.target.value as Output)} className={SELECT_CLASS}>
									<option value="PDF">One PDF</option>
									<option value="JPG">JPG pictures</option>
									<option value="PNG">PNG pictures</option>
								</select>
							</ToolField>
							<Button size="lg" className="w-full" disabled={busy !== ""} onClick={() => void save()}>
								<FileDown aria-hidden="true" className="mr-2 h-4 w-4" />
								Save {pages.length === 1 ? "1 page" : `${pages.length} pages`} as {output}
							</Button>
						</ToolPanel>
					</ToolGridSide>
				</ToolGrid>
			)}

			{pages.length > 0 && (
				<ToolPanel>
					<ToolSectionTitle title="Page order" />
					<ol className="grid grid-cols-1 gap-3 sm:grid-cols-2">
						{pages.map((page, index) => (
							<li key={page.id} className="flex items-center gap-2 rounded-(--radius-container) border border-(--color-border) p-2">
								<button
									type="button"
									aria-pressed={page.id === activeId}
									onClick={() => setActiveId(page.id)}
									className={cn(
										"flex min-w-0 flex-1 items-center gap-3 rounded-(--radius-element) p-1 text-left text-sm focus-visible:outline-2 focus-visible:outline-(--color-accent)",
										page.id === activeId && "bg-(--color-background-muted) font-semibold",
									)}
								>
									{/* eslint-disable-next-line @next/next/no-img-element */}
									<img src={page.previewUrl} alt="" className="h-12 w-10 shrink-0 object-cover" />
									<span className="min-w-0 break-words">
										{index + 1}. {page.name}
										{!page.found && page.corners === WHOLE_PHOTO && <span className="block text-xs text-(--color-text-warning)">Set the corners</span>}
									</span>
								</button>
								<Button size="icon" variant="ghost" aria-label={`Move page ${index + 1} up`} disabled={index === 0} onClick={() => movePage(page, -1)}>
									<ArrowUp aria-hidden="true" className="h-4 w-4" />
								</Button>
								<Button size="icon" variant="ghost" aria-label={`Move page ${index + 1} down`} disabled={index === pages.length - 1} onClick={() => movePage(page, 1)}>
									<ArrowDown aria-hidden="true" className="h-4 w-4" />
								</Button>
								<Button size="icon" variant="ghost" aria-label={`Remove page ${index + 1}`} onClick={() => removePage(page)}>
									<Trash2 aria-hidden="true" className="h-4 w-4" />
								</Button>
							</li>
						))}
					</ol>
				</ToolPanel>
			)}
			<p role="status" className={cn("text-sm", busy ? "text-(--color-text-secondary)" : "text-(--color-text-success)")}>
				{busy || status}
			</p>
		</ToolShell>
	);
}
