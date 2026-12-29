"use client";

/**
 * @file src/components/tools/exam/PassportPhotoMaker.tsx
 * @description Upload file and print sheet for passport, OCI and visa photos.
 * Sizes come from `src/lib/exam/passport-photos.ts`.
 */

import { Download, FileText, RotateCw, Trash2 } from "lucide-react";
import * as React from "react";

import {
	ToolDropzone,
	ToolField,
	ToolFileBar,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolModeTabs,
	ToolPanel,
	ToolPreviewFrame,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
	backgroundOf,
	closePhoto,
	encodeCanvas,
	hasTransparency,
	jpegBlob,
	jpegEncoder,
	type OpenedPhoto,
	openPhoto,
	quarterTurn,
	renderUpload,
} from "@/lib/exam/exam-canvas";
import { RULES_CHECKED_ON } from "@/lib/exam/exam-rules";
import { formatKb, pixelProblem, rangeProblem } from "@/lib/exam/file-size";
import { type BackgroundVerdict, CENTRED, cropRect, type Framing, sheetLayout } from "@/lib/exam/frame";
import { mmToPixels, PAPERS, PASSPORT_PHOTOS, SHEET_GAP } from "@/lib/exam/passport-photos";
import { makeSurface, saveBlob } from "@/lib/image/print-render";
import { cn } from "@/lib/utils";

import { Framer } from "./Framer";
import { type Check, CheckList, Message } from "./parts";
import { BACKGROUND } from "./UploadFileStudio";

const SHEET_DPI = 300;

const FILLS = [
	{ value: "#ffffff", label: "White" },
	{ value: "#dbe9f6", label: "Light blue" },
	{ value: "#ededed", label: "Light gray" },
];

interface UploadFile {
	url: string;
	bytes: Uint8Array;
	over: boolean;
	width: number;
	height: number;
	enlarged: number;
	background: BackgroundVerdict;
}

interface Sheet {
	url: string;
	blob: Blob;
	bytes: Uint8Array;
	width: number;
	height: number;
}

export default function PassportPhotoMaker() {
	const id = React.useId();
	const [presetId, setPresetId] = React.useState(PASSPORT_PHOTOS[0].id);
	const preset = PASSPORT_PHOTOS.find((entry) => entry.id === presetId) ?? PASSPORT_PHOTOS[0];
	const [size, setSize] = React.useState({ width: String(preset.width), height: String(preset.height) });
	const [maxKb, setMaxKb] = React.useState(String(preset.maxKb));
	const [view, setView] = React.useState<"upload" | "print">("upload");
	const [paperId, setPaperId] = React.useState(PAPERS[0].id);
	const [copies, setCopies] = React.useState("");
	const [photo, setPhoto] = React.useState<OpenedPhoto | null>(null);
	const [clear, setClear] = React.useState(false);
	const [backdrop, setBackdrop] = React.useState(FILLS[0].value);
	const [framing, setFraming] = React.useState<Framing>(CENTRED);
	const [file, setFile] = React.useState<UploadFile | null>(null);
	const [sheet, setSheet] = React.useState<Sheet | null>(null);
	const [opening, setOpening] = React.useState(false);
	const [working, setWorking] = React.useState(false);
	const [error, setError] = React.useState<string | null>(null);

	const photoRef = React.useRef<OpenedPhoto | null>(null);
	const urls = React.useRef<{ file?: string; sheet?: string }>({});
	const openRun = React.useRef(0);
	React.useEffect(
		() => () => {
			openRun.current++;
			closePhoto(photoRef.current);
			for (const url of Object.values(urls.current)) if (url) URL.revokeObjectURL(url);
		},
		[],
	);

	const width = Number(size.width);
	const height = Number(size.height);
	const limit = Number(maxKb);
	const problem = pixelProblem(width, height) ?? rangeProblem(0, limit);
	const paper = PAPERS.find((entry) => entry.id === paperId) ?? PAPERS[0];
	const layout = sheetLayout(paper, { width: preset.widthMm, height: preset.heightMm }, paper.margin, SHEET_GAP);
	const wanted = copies === "" ? layout.copies : Math.floor(Number(copies));
	const copiesProblem = Number.isFinite(wanted) && wanted >= 1 && wanted <= layout.copies ? null : `Enter 1 to ${layout.copies}, the most that fits on ${paper.label}.`;

	const choosePreset = (next: string) => {
		const found = PASSPORT_PHOTOS.find((entry) => entry.id === next);
		if (!found) return;
		setPresetId(next);
		setSize({ width: String(found.width), height: String(found.height) });
		setMaxKb(String(found.maxKb));
		setCopies("");
	};

	const adopt = (next: OpenedPhoto) => {
		if (photoRef.current?.canvas !== next.canvas) closePhoto(photoRef.current);
		photoRef.current = next;
		setPhoto(next);
		setClear(hasTransparency(next.canvas));
		setFraming(CENTRED);
	};

	const open = async (files: File[]) => {
		if (!files[0]) return;
		const run = ++openRun.current;
		setError(null);
		setOpening(true);
		try {
			const next = await openPhoto(files[0]);
			if (run !== openRun.current) return closePhoto(next);
			adopt(next);
		} catch (reason) {
			if (run === openRun.current) setError(reason instanceof Error ? reason.message : "The photo could not be opened.");
		} finally {
			if (run === openRun.current) setOpening(false);
		}
	};

	const remove = () => {
		openRun.current++;
		closePhoto(photoRef.current);
		photoRef.current = null;
		setPhoto(null);
		setFile(null);
		setSheet(null);
		setError(null);
	};

	const turn = () => {
		if (photo) adopt({ ...photo, original: { width: photo.original.height, height: photo.original.width }, canvas: quarterTurn(photo.canvas) });
	};

	React.useEffect(() => {
		if (!photo || problem) return;
		let current = true;
		const timer = setTimeout(async () => {
			setWorking(true);
			try {
				const box = { width, height };
				const canvas = renderUpload(photo.canvas, box, { mode: "crop", framing, background: backdrop });
				const made = await encodeCanvas(canvas, 0, limit, Math.round((width / preset.widthMm) * 25.4));
				if (!current) return;
				const crop = cropRect(photo.canvas, box, framing);
				if (urls.current.file) URL.revokeObjectURL(urls.current.file);
				const url = (urls.current.file = URL.createObjectURL(jpegBlob(made.bytes)));
				setFile({
					url,
					bytes: made.bytes,
					over: made.status === "over",
					width,
					height,
					enlarged: (width * photo.canvas.width) / (crop.width * photo.original.width),
					background: backgroundOf(canvas),
				});
				setError(null);
			} catch (reason) {
				if (current) setError(reason instanceof Error ? reason.message : "The file could not be made.");
			} finally {
				if (current) setWorking(false);
			}
		}, 160);
		return () => {
			current = false;
			clearTimeout(timer);
		};
	}, [photo, problem, width, height, limit, framing, backdrop, preset.widthMm]);

	const { columns, rows, turned } = layout;
	React.useEffect(() => {
		if (!photo || view !== "print" || copiesProblem) return;
		let current = true;
		const timer = setTimeout(async () => {
			setWorking(true);
			try {
				const px = (mm: number) => mmToPixels(mm, SHEET_DPI);
				const upright = { width: px(preset.widthMm), height: px(preset.heightMm) };
				const one = renderUpload(photo.canvas, upright, { mode: "crop", framing, background: backdrop });
				const cell = turned ? quarterTurn(one) : one;
				const step = { x: cell.width + px(SHEET_GAP), y: cell.height + px(SHEET_GAP) };
				const page = makeSurface({ width: px(paper.width), height: px(paper.height) });
				page.ctx.fillStyle = "#ffffff";
				page.ctx.fillRect(0, 0, page.canvas.width, page.canvas.height);
				const left = Math.round((page.canvas.width - (columns * step.x - px(SHEET_GAP))) / 2);
				const top = Math.round((page.canvas.height - (rows * step.y - px(SHEET_GAP))) / 2);
				page.ctx.strokeStyle = "#c4c4c4";
				page.ctx.lineWidth = 1;
				for (let i = 0; i < wanted; i++) {
					const x = left + (i % columns) * step.x;
					const y = top + Math.floor(i / columns) * step.y;
					page.ctx.drawImage(cell, x, y);
					page.ctx.strokeRect(x - 0.5, y - 0.5, cell.width + 1, cell.height + 1);
				}
				const bytes = await jpegEncoder(page.canvas, SHEET_DPI)(94);
				if (!current) return;
				if (urls.current.sheet) URL.revokeObjectURL(urls.current.sheet);
				const blob = jpegBlob(bytes);
				const url = (urls.current.sheet = URL.createObjectURL(blob));
				setSheet({ url, blob, bytes, width: page.canvas.width, height: page.canvas.height });
				page.canvas.width = 0;
				setError(null);
			} catch (reason) {
				if (current) setError(reason instanceof Error ? reason.message : "The print sheet could not be made.");
			} finally {
				if (current) setWorking(false);
			}
		}, 200);
		return () => {
			current = false;
			clearTimeout(timer);
		};
	}, [photo, view, framing, backdrop, preset, paper, wanted, copiesProblem, columns, rows, turned]);

	const savePdf = async () => {
		if (!sheet) return;
		try {
			const { PDFDocument } = await import("pdf-lib");
			const pdf = await PDFDocument.create();
			const points = { width: (paper.width / 25.4) * 72, height: (paper.height / 25.4) * 72 };
			const page = pdf.addPage([points.width, points.height]);
			page.drawImage(await pdf.embedJpg(sheet.bytes), { x: 0, y: 0, ...points });
			saveBlob(new Blob([(await pdf.save()) as BlobPart], { type: "application/pdf" }), `passport-photos-${paper.id}-${wanted}.pdf`);
		} catch {
			setError("The PDF could not be made. Save the sheet as JPG instead.");
		}
	};

	const checks: Check[] = file
		? [
				{ label: "File type", value: "JPEG", ok: true },
				{ label: "Pixels", value: `${file.width} × ${file.height}`, ok: file.width === preset.width && file.height === preset.height ? true : null },
				{ label: "File size", value: formatKb(file.bytes.length), ok: !file.over },
				{ label: "Background", ...backgroundCheck(preset.id, file.background) },
			]
		: [];

	return (
		<ToolShell>
			<ToolPanel>
				<div className="grid gap-4 sm:grid-cols-2">
					<ToolField label="Photo for" fieldId={`${id}-for`}>
						<Select value={presetId} onValueChange={choosePreset}>
							<SelectTrigger id={`${id}-for`} aria-label="Photo for">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{PASSPORT_PHOTOS.map((entry) => (
									<SelectItem key={entry.id} value={entry.id}>
										{entry.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</ToolField>
					<div className="text-sm text-(--color-text-secondary)">
						<p>
							<strong className="text-(--color-text-primary)">
								{preset.widthMm} × {preset.heightMm} mm, {preset.width} × {preset.height} px
							</strong>
						</p>
						<p>Background: {preset.background}</p>
						<p>Face: {preset.faceText}</p>
					</div>
				</div>
			</ToolPanel>

			<ToolGrid>
				<ToolGridMain>
					{photo ? (
						<ToolPanel>
							<ToolSectionTitle>Place the face</ToolSectionTitle>
							<Framer
								photo={photo}
								box={problem ? preset : { width, height }}
								framing={framing}
								onFraming={setFraming}
								faceShare={preset.faceShare}
							/>
							{clear && (
								<div className="space-y-2">
									<p className="text-sm font-medium text-(--color-text-primary)">Color behind the cut-out</p>
									<div className="flex flex-wrap gap-2">
										{FILLS.map((option) => (
											<Button
												key={option.value}
												type="button"
												size="sm"
												variant={backdrop === option.value ? "default" : "outline"}
												aria-pressed={backdrop === option.value}
												onClick={() => setBackdrop(option.value)}
											>
												{option.label}
											</Button>
										))}
									</div>
								</div>
							)}
							<ToolFileBar>
								<span className="min-w-0 [overflow-wrap:anywhere]">
									{photo.name} · {photo.original.width} × {photo.original.height} px
								</span>
								<span className="flex gap-2">
									<Button type="button" size="sm" variant="outline" onClick={turn}>
										<RotateCw aria-hidden="true" className="h-3.5 w-3.5" />
										Turn 90°
									</Button>
									<Button type="button" size="sm" variant="outline" onClick={remove}>
										<Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
										Remove
									</Button>
								</span>
							</ToolFileBar>
						</ToolPanel>
					) : (
						<ToolDropzone
							title={opening ? "Opening the photo…" : "Choose or drop a front-facing photo"}
							subtitle="JPG, PNG, WebP or HEIC. Stand in front of a plain wall, in even light."
							accept="image/*,.heic,.heif"
							disabled={opening}
							onFiles={open}
						/>
					)}
					{error && <Message tone="error">{error}</Message>}
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolModeTabs
							ariaLabel="What to make"
							value={view}
							onChange={(next) => setView(next as "upload" | "print")}
							tabs={[
								{ value: "upload", label: "File to upload" },
								{ value: "print", label: "Sheet to print" },
							]}
						/>
						{view === "upload" ? (
							<>
								<div className="grid grid-cols-3 gap-3">
									<ToolField
										label="Width (px)"
										fieldId={`${id}-w`}
										type="number"
										inputMode="numeric"
										value={size.width}
										onChange={(event) => setSize({ ...size, width: event.target.value })}
									/>
									<ToolField
										label="Height (px)"
										fieldId={`${id}-h`}
										type="number"
										inputMode="numeric"
										value={size.height}
										onChange={(event) => setSize({ ...size, height: event.target.value })}
									/>
									<ToolField
										label="Max KB"
										fieldId={`${id}-kb`}
										type="number"
										inputMode="decimal"
										value={maxKb}
										onChange={(event) => setMaxKb(event.target.value)}
									/>
								</div>
								{problem && <Message tone="error">{problem}</Message>}
								<div aria-live="polite" aria-busy={working} className="space-y-4">
									{file && photo && !problem && (
										<>
											<ToolPreviewFrame className={cn("flex justify-center transition-opacity", working && "opacity-50")}>
												{/* eslint-disable-next-line @next/next/no-img-element */}
												<img
													src={file.url}
													width={file.width}
													height={file.height}
													alt={`Finished photo, ${file.width} × ${file.height} pixels`}
													className="h-auto max-h-64 w-auto max-w-full border border-(--color-border) object-contain"
												/>
											</ToolPreviewFrame>
											<CheckList items={checks} />
											{file.over && (
												<Message tone="error" title={`This cannot get under ${limit} KB`}>
													Even at the lowest JPEG quality the file is {formatKb(file.bytes.length)}. Raise the maximum or enter fewer pixels.
												</Message>
											)}
											{file.enlarged > 1.3 && (
												<Message tone="warn">
													The part you framed is smaller than the size asked for, so it was enlarged {file.enlarged.toFixed(1)} times and looks soft. Zoom out or use a
													larger photo.
												</Message>
											)}
										</>
									)}
									{!photo && <p className="text-sm text-(--color-text-secondary)">Your finished JPG and its checks appear here.</p>}
								</div>
								{file && photo && !problem && (
									<Button
										type="button"
										className="w-full"
										disabled={working || file.over}
										onClick={() => saveBlob(jpegBlob(file.bytes), `${preset.id}-photo-${file.width}x${file.height}.jpg`)}
									>
										<Download aria-hidden="true" className="h-4 w-4" />
										Download JPG ({formatKb(file.bytes.length)})
									</Button>
								)}
							</>
						) : (
							<>
								<div className="grid grid-cols-2 gap-3">
									<ToolField label="Paper" fieldId={`${id}-paper`}>
										<Select
											value={paperId}
											onValueChange={(next) => {
												setPaperId(next);
												setCopies("");
											}}
										>
											<SelectTrigger id={`${id}-paper`} aria-label="Paper">
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												{PAPERS.map((entry) => (
													<SelectItem key={entry.id} value={entry.id}>
														{entry.label}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</ToolField>
									<ToolField
										label="Copies"
										fieldId={`${id}-copies`}
										type="number"
										inputMode="numeric"
										min={1}
										max={layout.copies}
										placeholder={String(layout.copies)}
										value={copies}
										onChange={(event) => setCopies(event.target.value)}
									/>
								</div>
								{copiesProblem ? (
									<Message tone="error">{copiesProblem}</Message>
								) : (
									<p className="text-xs text-(--color-text-secondary)">
										{layout.copies} photos of {preset.widthMm} × {preset.heightMm} mm fit: {columns} across, {rows} down, {SHEET_GAP} mm apart
										{turned ? ", lying on their side" : ""}.
									</p>
								)}
								<div aria-live="polite" aria-busy={working}>
									{sheet && photo && !copiesProblem ? (
										<ToolPreviewFrame className={cn("flex justify-center transition-opacity", working && "opacity-50")}>
											{/* eslint-disable-next-line @next/next/no-img-element */}
											<img
												src={sheet.url}
												width={sheet.width}
												height={sheet.height}
												alt={`Print sheet with ${wanted} photos on ${paper.label}`}
												className="h-auto max-h-80 w-auto max-w-full border border-(--color-border) object-contain"
											/>
										</ToolPreviewFrame>
									) : (
										!photo && <p className="text-sm text-(--color-text-secondary)">Choose a photo to see the sheet.</p>
									)}
								</div>
								{sheet && photo && !copiesProblem && (
									<div className="grid gap-2 sm:grid-cols-2">
										<Button type="button" disabled={working} onClick={savePdf}>
											<FileText aria-hidden="true" className="h-4 w-4" />
											Save as PDF
										</Button>
										<Button type="button" variant="outline" disabled={working} onClick={() => saveBlob(sheet.blob, `passport-photos-${paper.id}-${wanted}.jpg`)}>
											<Download aria-hidden="true" className="h-4 w-4" />
											Save as JPG
										</Button>
									</div>
								)}
								<p className="text-xs text-(--color-text-secondary)">
									Print at “Actual size” or 100%. “Fit to page” makes the photos smaller than {preset.widthMm} × {preset.heightMm} mm.
								</p>
							</>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>

			<ToolPanel>
				<ToolSectionTitle>Rules for the {preset.label} photo</ToolSectionTitle>
				<ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-(--color-text-primary)">
					{preset.rules.map((rule) => (
						<li key={rule}>{rule}</li>
					))}
				</ul>
				<p className="text-xs leading-relaxed text-(--color-text-secondary)">
					{preset.source ? (
						<>
							{preset.source.throughSearch ? `Read through a search engine on ${RULES_CHECKED_ON} from` : `Checked on ${RULES_CHECKED_ON} against`}{" "}
							<a
								href={preset.source.url}
								target="_blank"
								rel="noopener noreferrer nofollow"
								className="font-medium text-(--color-text-primary) underline underline-offset-2 [overflow-wrap:anywhere]"
							>
								{preset.source.name}
							</a>
							. Follow the current notice of the office you apply to.{" "}
						</>
					) : (
						"This is a common print size, not the rule of one office. "
					)}
					SopKit is not connected with any government office.
				</p>
				{preset.id === "india" && (
					<Message tone="info" title="Applying in India at a Passport Seva Kendra?">
						Your photo is taken at the counter, so you do not need to bring or upload one. The 630 × 810 pixel file is for applications through an Indian
						embassy or consulate abroad.
					</Message>
				)}
			</ToolPanel>
		</ToolShell>
	);
}

/** White is right for most documents, but wrong for an OCI card. */
function backgroundCheck(presetId: string, found: BackgroundVerdict): Omit<Check, "label"> {
	if (presetId !== "oci") return BACKGROUND[found];
	if (found === "white") return { value: "White", ok: false, note: "The OCI portal asks for a light background that is not white. A pale blue or gray wall works." };
	if (found === "light") return { value: "Light, not white", ok: true };
	return BACKGROUND[found];
}
