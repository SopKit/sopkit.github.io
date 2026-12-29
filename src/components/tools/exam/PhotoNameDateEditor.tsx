"use client";

/**
 * @file src/components/tools/exam/PhotoNameDateEditor.tsx
 * @description Adds a strip with a name and a date to a photo, at an exact pixel
 * size and under a KB limit.
 */

import { CalendarDays, Download, RotateCw, Trash2 } from "lucide-react";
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
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { captionLines, type DateStyle, formatDate, layoutCaption } from "@/lib/exam/caption";
import { closePhoto, encodeCanvas, jpegBlob, type OpenedPhoto, openPhoto, quarterTurn, renderUpload } from "@/lib/exam/exam-canvas";
import { formatKb, pixelProblem, rangeProblem } from "@/lib/exam/file-size";
import { CENTRED, type Framing } from "@/lib/exam/frame";
import { baseName, makeSurface, saveBlob } from "@/lib/image/print-render";
import { cn } from "@/lib/utils";

import { Framer } from "./Framer";
import { CheckList, Message } from "./parts";

const FACE = "Arial, Helvetica, 'Noto Sans', 'Noto Sans Devanagari', sans-serif";

const SIZES = [
	{ label: "3.5 × 4.5 cm (413 × 531)", width: 413, height: 531 },
	{ label: "200 × 230", width: 200, height: 230 },
	{ label: "600 × 600", width: 600, height: 600 },
];

const STYLES: { value: DateStyle; label: string }[] = [
	{ value: "dd-mm-yyyy", label: "05-01-2027" },
	{ value: "dd/mm/yyyy", label: "05/01/2027" },
	{ value: "dd mon yyyy", label: "05 Jan 2027" },
];

const LABELS = [
	{ value: "none", label: "Date only", text: "" },
	{ value: "dop", label: "DOP: (date of photo)", text: "DOP:" },
	{ value: "date", label: "Date:", text: "Date:" },
	{ value: "dob", label: "DOB: (date of birth)", text: "DOB:" },
];

/** Text widths at a 100 px font. */
function measurer() {
	const { ctx } = makeSurface({ width: 1, height: 1 });
	ctx.font = `bold 100px ${FACE}`;
	return (text: string) => ctx.measureText(text).width;
}

interface Finished {
	url: string;
	bytes: Uint8Array;
	width: number;
	height: number;
	over: boolean;
	filler: number;
	fits: boolean;
}

export default function PhotoNameDateEditor() {
	const id = React.useId();
	const [name, setName] = React.useState("");
	const [date, setDate] = React.useState("");
	const [style, setStyle] = React.useState<DateStyle>("dd-mm-yyyy");
	const [labelId, setLabelId] = React.useState("none");
	const [capitals, setCapitals] = React.useState(true);
	const [place, setPlace] = React.useState<"below" | "over">("below");
	const [textSize, setTextSize] = React.useState(7);
	const [size, setSize] = React.useState({ width: "413", height: "531" });
	const [limits, setLimits] = React.useState({ min: "20", max: "50" });

	const [photo, setPhoto] = React.useState<OpenedPhoto | null>(null);
	const [framing, setFraming] = React.useState<Framing>(CENTRED);
	const [strip, setStrip] = React.useState(0);
	const [done, setDone] = React.useState<Finished | null>(null);
	const [opening, setOpening] = React.useState(false);
	const [working, setWorking] = React.useState(false);
	const [error, setError] = React.useState<string | null>(null);

	const photoRef = React.useRef<OpenedPhoto | null>(null);
	const urlRef = React.useRef<string | null>(null);
	const openRun = React.useRef(0);
	React.useEffect(
		() => () => {
			openRun.current++;
			closePhoto(photoRef.current);
			if (urlRef.current) URL.revokeObjectURL(urlRef.current);
		},
		[],
	);

	const width = Number(size.width);
	const height = Number(size.height);
	const minKb = Number(limits.min || "0");
	const maxKb = Number(limits.max);
	const problem = pixelProblem(width, height) ?? rangeProblem(minKb, maxKb);
	const lines = captionLines({
		name,
		date: formatDate(date, style),
		dateLabel: LABELS.find((entry) => entry.value === labelId)?.text ?? "",
		capitals,
	});
	const caption = lines.join("\n");

	const adopt = (next: OpenedPhoto) => {
		if (photoRef.current?.canvas !== next.canvas) closePhoto(photoRef.current);
		photoRef.current = next;
		setPhoto(next);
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
		setDone(null);
		setError(null);
	};

	React.useEffect(() => {
		if (!photo || problem) return;
		let current = true;
		const timer = setTimeout(async () => {
			setWorking(true);
			try {
				const texts = caption ? caption.split("\n") : [];
				const layout = layoutCaption(texts, width, (height * textSize) / 100, measurer());
				const area = { width, height: place === "below" ? height - layout.strip : height };
				if (area.height < height * 0.4) throw new Error("The text takes more than half of the picture. Make it smaller or shorten the name.");
				const picture = renderUpload(photo.canvas, area, { mode: "crop", framing });
				const { canvas, ctx } = makeSurface({ width, height });
				ctx.fillStyle = "#ffffff";
				ctx.fillRect(0, 0, width, height);
				ctx.drawImage(picture, 0, 0);
				const top = height - layout.strip;
				ctx.fillRect(0, top, width, layout.strip);
				ctx.fillStyle = "#000000";
				ctx.textAlign = "center";
				ctx.textBaseline = "middle";
				ctx.font = `bold ${layout.font}px ${FACE}`;
				for (const [i, text] of texts.entries()) ctx.fillText(text, width / 2, top + layout.centres[i]);
				const made = await encodeCanvas(canvas, minKb, maxKb, 300);
				if (!current) return;
				if (urlRef.current) URL.revokeObjectURL(urlRef.current);
				const url = (urlRef.current = URL.createObjectURL(jpegBlob(made.bytes)));
				setStrip(place === "below" ? layout.strip : 0);
				setDone({ url, bytes: made.bytes, width, height, over: made.status === "over", filler: made.filler, fits: layout.fits });
				setError(null);
			} catch (reason) {
				if (!current) return;
				setDone(null);
				setError(reason instanceof Error ? reason.message : "The picture could not be made.");
			} finally {
				if (current) setWorking(false);
			}
		}, 160);
		return () => {
			current = false;
			clearTimeout(timer);
		};
	}, [photo, problem, caption, width, height, minKb, maxKb, textSize, place, framing]);

	return (
		<ToolShell>
			<Message tone="info" title="Check that your form really asks for this">
				The current SSC, UPSC, NEET, JEE Main, CUET, IBPS and RRB Group D documents we read do not ask for a name or date printed on the photo. Add them only when your
				own notice, college or employer says so.
			</Message>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle>Text on the photo</ToolSectionTitle>
						<ToolField
							label="Name"
							fieldId={`${id}-name`}
							value={name}
							maxLength={60}
							autoComplete="off"
							placeholder="As written in your form"
							onChange={(event) => setName(event.target.value)}
						/>
						<div className="grid gap-4 sm:grid-cols-2">
							<ToolField label="Date" fieldId={`${id}-date`} type="date" value={date} onChange={(event) => setDate(event.target.value)} />
							<ToolField label="Date looks like" fieldId={`${id}-style`}>
								<Select value={style} onValueChange={(next) => setStyle(next as DateStyle)}>
									<SelectTrigger id={`${id}-style`} aria-label="Date looks like">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{STYLES.map((entry) => (
											<SelectItem key={entry.value} value={entry.value}>
												{entry.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</ToolField>
						</div>
						<div className="flex flex-wrap items-end gap-3">
							<ToolField label="Before the date" fieldId={`${id}-label`} className="min-w-48 flex-1">
								<Select value={labelId} onValueChange={setLabelId}>
									<SelectTrigger id={`${id}-label`} aria-label="Before the date">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{LABELS.map((entry) => (
											<SelectItem key={entry.value} value={entry.value}>
												{entry.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</ToolField>
							<Button
								type="button"
								variant="outline"
								onClick={() => {
									const now = new Date();
									setDate(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`);
								}}
							>
								<CalendarDays aria-hidden="true" className="h-4 w-4" />
								Use today
							</Button>
						</div>
						<div className="flex items-center justify-between gap-4">
							<p className="text-sm font-medium text-(--color-text-primary)">Name in capital letters</p>
							<Switch aria-label="Name in capital letters" checked={capitals} onCheckedChange={setCapitals} />
						</div>
						<ToolModeTabs
							ariaLabel="Where the text goes"
							value={place}
							onChange={(next) => setPlace(next as "below" | "over")}
							tabs={[
								{ value: "below", label: "Strip below the photo" },
								{ value: "over", label: "Strip over the photo" },
							]}
						/>
						<div className="space-y-1.5">
							<div className="flex justify-between text-xs text-(--color-text-secondary)">
								<span>Text size</span>
								<span className="font-mono">{textSize}% of the height</span>
							</div>
							<Slider aria-label="Text size" min={3} max={14} value={[textSize]} onValueChange={([value]) => setTextSize(value)} />
						</div>
					</ToolPanel>

					{photo ? (
						<ToolPanel>
							<ToolSectionTitle>Frame the photo</ToolSectionTitle>
							<Framer photo={photo} box={problem ? SIZES[0] : { width, height: Math.max(10, height - strip) }} framing={framing} onFraming={setFraming} />
							<ToolFileBar>
								<span className="min-w-0 [overflow-wrap:anywhere]">
									{photo.name} · {photo.original.width} × {photo.original.height} px
								</span>
								<span className="flex gap-2">
									<Button
										type="button"
										size="sm"
										variant="outline"
										onClick={() =>
											adopt({ ...photo, original: { width: photo.original.height, height: photo.original.width }, canvas: quarterTurn(photo.canvas) })
										}
									>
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
							title={opening ? "Opening the photo…" : "Choose or drop your photo"}
							subtitle="JPG, PNG, WebP or HEIC"
							accept="image/*,.heic,.heif"
							disabled={opening}
							onFiles={open}
						/>
					)}
					{error && <Message tone="error">{error}</Message>}
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle>Finished photo</ToolSectionTitle>
						<div aria-live="polite" aria-busy={working} className="space-y-4">
							{done && photo && !problem ? (
								<>
									<ToolPreviewFrame className={cn("flex justify-center transition-opacity", working && "opacity-50")}>
										{/* eslint-disable-next-line @next/next/no-img-element */}
										<img
											src={done.url}
											width={done.width}
											height={done.height}
											alt={lines.length > 0 ? `Photo with the text ${lines.join(", ")}` : "Photo without text yet"}
											className="h-auto max-h-80 w-auto max-w-full border border-(--color-border) object-contain"
										/>
									</ToolPreviewFrame>
									<CheckList
										items={[
											{ label: "Text", value: lines.length > 0 ? lines.join(" / ") : "None yet", ok: lines.length > 0 && done.fits },
											{ label: "Pixels", value: `${done.width} × ${done.height}`, ok: true },
											{ label: "File size", value: formatKb(done.bytes.length), ok: !done.over },
										]}
									/>
									{!done.fits && <Message tone="warn">The name is too long for this width, so its ends are cut off. Shorten it or use a wider picture.</Message>}
									{done.over && <Message tone="error">Even at the lowest quality this is above {maxKb} KB. Use fewer pixels or a higher maximum.</Message>}
									{done.filler > 0 && (
										<p className="text-xs text-(--color-text-secondary)">
											The picture alone is {formatKb(done.bytes.length - done.filler)}. Empty comment data lifts it over {minKb} KB without changing how it looks.
										</p>
									)}
								</>
							) : (
								<p className="text-sm text-(--color-text-secondary)">{problem ?? (photo ? "Working…" : "Add a photo and type a name to see the result here.")}</p>
							)}
						</div>
						{done && photo && !problem && (
							<Button
								type="button"
								className="w-full"
								disabled={working || done.over || lines.length === 0}
								onClick={() => saveBlob(jpegBlob(done.bytes), `${baseName(photo.name)}-with-name.jpg`)}
							>
								<Download aria-hidden="true" className="h-4 w-4" />
								{lines.length === 0 ? "Type a name or date first" : `Download JPG (${formatKb(done.bytes.length)})`}
							</Button>
						)}
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle>Size of the finished file</ToolSectionTitle>
						<div className="flex flex-wrap gap-2">
							{SIZES.map((option) => {
								const on = option.width === width && option.height === height;
								return (
									<Button
										key={option.label}
										type="button"
										size="sm"
										variant={on ? "default" : "outline"}
										aria-pressed={on}
										onClick={() => setSize({ width: String(option.width), height: String(option.height) })}
									>
										{option.label}
									</Button>
								);
							})}
						</div>
						<div className="grid grid-cols-2 gap-4">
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
								label="Minimum (KB)"
								fieldId={`${id}-min`}
								type="number"
								inputMode="decimal"
								value={limits.min}
								onChange={(event) => setLimits({ ...limits, min: event.target.value })}
							/>
							<ToolField
								label="Maximum (KB)"
								fieldId={`${id}-max`}
								type="number"
								inputMode="decimal"
								value={limits.max}
								onChange={(event) => setLimits({ ...limits, max: event.target.value })}
							/>
						</div>
						{problem && <Message tone="error">{problem}</Message>}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
