"use client";

/**
 * @file src/components/tools/exam/UploadFileStudio.tsx
 * @description Makes the photo, signature and other image files an official form
 * asks for. The rules come from `src/lib/exam/exam-rules.ts`; this component
 * knows nothing about any single exam. A rule set without a `url` is a general
 * one: its `document` is then only the heading of the list of points.
 */

import { Download, RotateCw, Trash2 } from "lucide-react";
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
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { backgroundOf, closePhoto, encodeCanvas, findInk, jpegBlob, type OpenedPhoto, openPhoto, quarterTurn, renderUpload } from "@/lib/exam/exam-canvas";
import { kbWindow, type RuleSet, type UploadRule } from "@/lib/exam/exam-rules";
import { formatKb, pixelProblem, rangeProblem } from "@/lib/exam/file-size";
import { type BackgroundVerdict, CENTRED, cropRect, fitInside, type Framing, type Rect } from "@/lib/exam/frame";
import { saveBlob } from "@/lib/image/print-render";
import { cn } from "@/lib/utils";

import { Framer } from "./Framer";
import { CheckList, Message, SourceLine } from "./parts";

export type StudioLanguage = "en" | "hi";

const WORDS = {
	en: {
		tabs: "File to prepare",
		drop: (what: string) => `Choose or drop your ${what.toLowerCase()}`,
		dropHint: "JPG, PNG, WebP or HEIC. The file is ready as soon as it opens.",
		frameTitle: "Frame the photo",
		frameHelp: "Drag the picture, or use the sliders. The dashed oval marks a head from hair to chin. It is a guide and is not saved in the file.",
		tidyTitle: "Tidy the picture",
		zoom: "Zoom",
		sideways: "Left or right",
		upDown: "Up or down",
		trim: "Trim empty paper",
		trimHint: "Cuts away blank paper so the writing fills the box.",
		noInk: "No clear writing was found to trim around, so the whole picture is used.",
		whiten: "Make the paper white",
		whitenHint: "Removes gray paper and shadows. Ink keeps its color.",
		fill: "Fill the whole box",
		fillHint: "Crops the edges instead of adding white space.",
		turn: "Turn 90°",
		remove: "Remove",
		center: "Center again",
		opening: "Opening the picture…",
		result: "Finished file",
		working: "Working…",
		fileType: "File type",
		fileSize: "File size",
		pixels: "Pixels",
		dpi: "DPI written in the file",
		background: "Background",
		ok: "OK",
		bad: "Check this",
		download: (kb: string) => `Download JPG (${kb})`,
		asks: (name: string) => `What the ${name} document asks`,
		sizeTitle: "Size and limits",
		width: "Width (px)",
		height: "Height (px)",
		min: "Minimum (KB)",
		max: "Maximum (KB)",
		reset: "Back to the listed values",
		changed: (window: string) => `You changed the limits. The document says ${window}.`,
	},
	hi: {
		tabs: "कौन सी फाइल बनानी है",
		drop: (what: string) => `${what} चुनें या यहाँ छोड़ें`,
		dropHint: "JPG, PNG, WebP या HEIC। चुनते ही फाइल तैयार हो जाती है।",
		frameTitle: "फोटो सही जगह रखें",
		frameHelp: "फोटो को खींचकर या स्लाइडर से खिसकाएँ। बिंदीदार घेरा बालों से ठुड्डी तक सिर की जगह दिखाता है, वह फाइल में नहीं आता।",
		tidyTitle: "इमेज साफ करें",
		zoom: "ज़ूम",
		sideways: "बाएँ या दाएँ",
		upDown: "ऊपर या नीचे",
		trim: "खाली कागज़ काटें",
		trimHint: "खाली हिस्सा कट जाता है और लिखावट पूरे बॉक्स में आती है।",
		noInk: "काटने के लिए साफ लिखावट नहीं मिली, इसलिए पूरी इमेज ली गई है।",
		whiten: "कागज़ को सफेद करें",
		whitenHint: "धूसर कागज़ और छाया हट जाती है। स्याही का रंग वही रहता है।",
		fill: "पूरा बॉक्स भरें",
		fillHint: "सफेद जगह जोड़ने के बजाय किनारे काटे जाते हैं।",
		turn: "90° घुमाएँ",
		remove: "हटाएँ",
		center: "फिर बीच में लाएँ",
		opening: "इमेज खुल रही है…",
		result: "तैयार फाइल",
		working: "बन रही है…",
		fileType: "फाइल का प्रकार",
		fileSize: "फाइल साइज़",
		pixels: "पिक्सेल",
		dpi: "फाइल में लिखा DPI",
		background: "बैकग्राउंड",
		ok: "ठीक",
		bad: "जाँचें",
		download: (kb: string) => `JPG डाउनलोड करें (${kb})`,
		asks: (name: string) => `${name} के दस्तावेज़ में क्या माँगा गया है`,
		sizeTitle: "साइज़ और सीमा",
		width: "चौड़ाई (px)",
		height: "ऊँचाई (px)",
		min: "न्यूनतम (KB)",
		max: "अधिकतम (KB)",
		reset: "मूल मान वापस लाएँ",
		changed: (window: string) => `आपने सीमा बदली है। दस्तावेज़ में ${window} लिखा है।`,
	},
} as const;

export const BACKGROUND: Record<BackgroundVerdict, { value: string; ok: boolean | null; note?: string }> = {
	white: { value: "White", ok: true },
	light: { value: "Light, not quite white", ok: null, note: "Judged from the two top corners. A shadow on the wall can cause this." },
	coloured: { value: "Colored", ok: false, note: "Judged from the two top corners. Retake the photo in front of a white wall if the form asks for white." },
	dark: { value: "Dark", ok: false, note: "Judged from the two top corners. Retake the photo in front of a white wall if the form asks for white." },
	uneven: { value: "Uneven", ok: null, note: "The two top corners differ or show a pattern. Look for shadows, objects or hair there." },
};

interface Finished {
	url: string;
	bytes: Uint8Array;
	status: "fits" | "filled" | "over";
	quality: number;
	filler: number;
	width: number;
	height: number;
	/** Above 1 when the picture had to be blown up to reach the size. */
	enlarged: number;
	background: BackgroundVerdict | null;
}

interface StudioProps {
	rules: RuleSet;
	/** Upload shown first; the first of the rule set when left out. */
	startWith?: string;
	language?: StudioLanguage;
	/** Sits above the result on the side column. */
	sideSlot?: React.ReactNode;
}

export default function UploadFileStudio({ rules, startWith, language = "en", sideSlot }: StudioProps) {
	const words = WORDS[language];
	const [active, setActive] = React.useState(startWith ?? rules.uploads[0].id);
	const [visited, setVisited] = React.useState<string[]>([active]);
	const pick = (id: string) => {
		setActive(id);
		setVisited((seen) => (seen.includes(id) ? seen : [...seen, id]));
	};

	return (
		<div className="space-y-6">
			{rules.uploads.length > 1 && (
				<ToolModeTabs
					ariaLabel={words.tabs}
					value={active}
					onChange={pick}
					tabs={rules.uploads.map((upload) => ({ value: upload.id, label: language === "hi" ? upload.labelHi : upload.label }))}
				/>
			)}
			{rules.uploads
				.filter((upload) => visited.includes(upload.id))
				.map((upload) => (
					// Kept mounted, so switching tabs does not lose a finished file.
					<div key={upload.id} hidden={upload.id !== active}>
						<UploadWorkspace rule={upload} rules={rules} active={upload.id === active} language={language} sideSlot={sideSlot} />
					</div>
				))}
		</div>
	);
}

function UploadWorkspace({
	rule,
	rules,
	active,
	language,
	sideSlot,
}: {
	rule: UploadRule;
	rules: RuleSet;
	active: boolean;
	language: StudioLanguage;
	sideSlot?: React.ReactNode;
}) {
	const words = WORDS[language];
	const label = language === "hi" ? rule.labelHi : rule.label;
	const id = React.useId();

	const [photo, setPhoto] = React.useState<OpenedPhoto | null>(null);
	const [ink, setInk] = React.useState<Rect | null>(null);
	const [framing, setFraming] = React.useState<Framing>(CENTRED);
	const [trim, setTrim] = React.useState(true);
	const [whiten, setWhiten] = React.useState(rule.kind === "signature" || rule.kind === "handwriting");
	const [fill, setFill] = React.useState(rule.kind === "photo");
	const [size, setSize] = React.useState({ width: String(rule.width), height: String(rule.height) });
	const [limits, setLimits] = React.useState({ min: String(rule.minKb), max: String(rule.maxKb) });
	const [opening, setOpening] = React.useState(false);
	const [working, setWorking] = React.useState(false);
	const [error, setError] = React.useState<string | null>(null);
	const [done, setDone] = React.useState<Finished | null>(null);

	const width = Number(size.width);
	const height = Number(size.height);
	const minKb = Number(limits.min || "0");
	const maxKb = Number(limits.max);
	const sizeError = pixelProblem(width, height);
	const limitError = rangeProblem(minKb, maxKb);

	const photoRef = React.useRef<OpenedPhoto | null>(null);
	const urlRef = React.useRef<string | null>(null);
	const openRun = React.useRef(0);
	const replacePhoto = (next: OpenedPhoto | null) => {
		if (photoRef.current?.canvas !== next?.canvas) closePhoto(photoRef.current);
		photoRef.current = next;
		setPhoto(next);
	};
	const publish = React.useCallback((next: Finished | null) => {
		if (urlRef.current) URL.revokeObjectURL(urlRef.current);
		urlRef.current = next?.url ?? null;
		setDone(next);
	}, []);
	React.useEffect(
		() => () => {
			openRun.current++;
			closePhoto(photoRef.current);
			if (urlRef.current) URL.revokeObjectURL(urlRef.current);
		},
		[],
	);

	const adopt = (next: OpenedPhoto) => {
		replacePhoto(next);
		setFraming(CENTRED);
		setInk(rule.kind === "photo" ? null : findInk(next.canvas));
	};

	const open = async (files: File[]) => {
		if (!files[0]) return;
		const run = ++openRun.current;
		setError(null);
		setOpening(true);
		try {
			const next = await openPhoto(files[0]);
			if (run !== openRun.current) return closePhoto(next);
			setTrim(rule.kind !== "document");
			adopt(next);
		} catch (reason) {
			if (run === openRun.current) setError(reason instanceof Error ? reason.message : "The picture could not be opened.");
		} finally {
			if (run === openRun.current) setOpening(false);
		}
	};

	const remove = () => {
		openRun.current++;
		replacePhoto(null);
		publish(null);
		setError(null);
	};

	const turn = () => {
		if (!photo) return;
		adopt({
			...photo,
			original: { width: photo.original.height, height: photo.original.width },
			canvas: quarterTurn(photo.canvas),
		});
	};

	// Encode shortly after the last change, so dragging stays smooth.
	const usable = photo !== null && !sizeError && !limitError;
	React.useEffect(() => {
		if (!usable || !photo) return;
		let current = true;
		const timer = setTimeout(async () => {
			setWorking(true);
			try {
				const box = { width, height };
				const keep = trim ? ink : null;
				const canvas = renderUpload(photo.canvas, box, fill ? { mode: "crop", framing } : { mode: "fit", keep, whiten, mono: Boolean(rule.mono) });
				const result = await encodeCanvas(canvas, minKb, maxKb, rule.dpi);
				if (!current) return;
				const shown = keep ?? photo.canvas;
				const perPixel = photo.original.width / photo.canvas.width;
				const enlarged = fill
					? width / (cropRect(photo.canvas, box, framing).width * perPixel)
					: fitInside(shown, box).width / (shown.width * perPixel);
				publish({
					...result,
					url: URL.createObjectURL(jpegBlob(result.bytes)),
					width,
					height,
					enlarged,
					background: rule.kind === "photo" ? backgroundOf(canvas) : null,
				});
				setError(null);
			} catch (reason) {
				if (current) {
					publish(null);
					setError(reason instanceof Error ? reason.message : "The file could not be made.");
				}
			} finally {
				if (current) setWorking(false);
			}
		}, 160);
		return () => {
			current = false;
			clearTimeout(timer);
		};
	}, [usable, photo, ink, framing, trim, whiten, fill, width, height, minKb, maxKb, rule, publish]);

	const sizeChanged = width !== rule.width || height !== rule.height;
	const limitsChanged = minKb !== rule.minKb || maxKb !== rule.maxKb;
	const fileName = `${rule.fileName ?? `${rules.id}-${rule.id}-${done?.width}x${done?.height}`}.jpg`;

	return (
		<div className="space-y-6">
			{rule.outOfUse && <Message tone="warn">{rule.outOfUse}</Message>}
			<ToolGrid>
				<ToolGridMain>
					{photo ? (
						<ToolPanel>
							<ToolSectionTitle>{fill ? words.frameTitle : words.tidyTitle}</ToolSectionTitle>
							{fill ? (
								<Framer
									photo={photo}
									box={{ width: sizeError ? rule.width : width, height: sizeError ? rule.height : height }}
									framing={framing}
									onFraming={setFraming}
									faceShare={rule.faceShare}
									words={words}
								/>
							) : (
								<Original photo={photo} />
							)}
							{rule.kind !== "photo" && (
								<div className="space-y-3">
									{ink && !fill && <Toggle label={words.trim} hint={words.trimHint} on={trim} onChange={setTrim} />}
									{!ink && !fill && rule.kind !== "document" && <p className="text-xs text-(--color-text-secondary)">{words.noInk}</p>}
									{!fill && rule.kind !== "document" && (
										<Toggle label={words.whiten} hint={words.whitenHint} on={whiten} onChange={setWhiten} />
									)}
									<Toggle label={words.fill} hint={words.fillHint} on={fill} onChange={setFill} />
								</div>
							)}
							<ToolFileBar>
								<span className="min-w-0 [overflow-wrap:anywhere]">
									{photo.name} · {photo.original.width} × {photo.original.height} px · {formatKb(photo.bytes)}
								</span>
								<span className="flex gap-2">
									<Button type="button" size="sm" variant="outline" onClick={turn}>
										<RotateCw aria-hidden="true" className="h-3.5 w-3.5" />
										{words.turn}
									</Button>
									<Button type="button" size="sm" variant="outline" onClick={remove}>
										<Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
										{words.remove}
									</Button>
								</span>
							</ToolFileBar>
						</ToolPanel>
					) : (
						<ToolDropzone
							title={opening ? words.opening : words.drop(label)}
							subtitle={words.dropHint}
							accept="image/*,.heic,.heif"
							disabled={opening}
							enablePaste={active}
							onFiles={open}
						/>
					)}
					{error && <Message tone="error">{error}</Message>}
				</ToolGridMain>

				<ToolGridSide>
					{sideSlot}
					{photo && (
						<ToolPanel>
							<ToolSectionTitle>{words.result}</ToolSectionTitle>
							<div aria-live="polite" aria-busy={working} className="space-y-4">
								{done && usable ? (
									<Result done={done} rule={rule} words={words} minKb={minKb} maxKb={maxKb} limitsChanged={limitsChanged && rules.url !== ""} dim={working} />
								) : (
									<p className="text-sm text-(--color-text-secondary)">{sizeError ?? limitError ?? words.working}</p>
								)}
							</div>
							{done && usable && (
								<>
									<Button
										type="button"
										className="w-full"
										disabled={working || done.status === "over"}
										onClick={() => saveBlob(jpegBlob(done.bytes), fileName)}
									>
										<Download aria-hidden="true" className="h-4 w-4" />
										{words.download(formatKb(done.bytes.length))}
									</Button>
									{rule.fileName && (
										<p className="text-xs text-(--color-text-secondary)">
											Saved as {fileName}, the name the form expects. If your browser adds “(1)”, rename the file before you upload it.
										</p>
									)}
								</>
							)}
						</ToolPanel>
					)}
					<ToolPanel>
						<ToolSectionTitle>{rules.url ? words.asks(rules.name) : rules.document}</ToolSectionTitle>
						<ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-(--color-text-primary)">
							{rule.asks.map((line) => (
								<li key={line}>{line}</li>
							))}
						</ul>
						{rules.url && <SourceLine rules={rules} hindi={language === "hi"} />}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>

			<ToolPanel>
				<ToolSectionTitle description={rule.sizeNote}>{words.sizeTitle}</ToolSectionTitle>
				{rule.choices && (
					<div className="flex flex-wrap gap-2">
						{rule.choices.map((choice) => {
							const on = choice.width === width && choice.height === height;
							return (
								<Button
									key={choice.label}
									type="button"
									size="sm"
									variant={on ? "default" : "outline"}
									aria-pressed={on}
									onClick={() => setSize({ width: String(choice.width), height: String(choice.height) })}
								>
									{choice.label}
								</Button>
							);
						})}
					</div>
				)}
				<div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
					<ToolField
						label={words.width}
						fieldId={`${id}-w`}
						type="number"
						inputMode="numeric"
						min={10}
						value={size.width}
						onChange={(event) => setSize({ ...size, width: event.target.value })}
					/>
					<ToolField
						label={words.height}
						fieldId={`${id}-h`}
						type="number"
						inputMode="numeric"
						min={10}
						value={size.height}
						onChange={(event) => setSize({ ...size, height: event.target.value })}
					/>
					<ToolField
						label={words.min}
						fieldId={`${id}-min`}
						type="number"
						inputMode="decimal"
						min={0}
						value={limits.min}
						onChange={(event) => setLimits({ ...limits, min: event.target.value })}
					/>
					<ToolField
						label={words.max}
						fieldId={`${id}-max`}
						type="number"
						inputMode="decimal"
						min={1}
						value={limits.max}
						onChange={(event) => setLimits({ ...limits, max: event.target.value })}
					/>
				</div>
				{(sizeError || limitError) && <Message tone="error">{sizeError ?? limitError}</Message>}
				{(sizeChanged || limitsChanged) && (
					<Button
						type="button"
						size="sm"
						variant="outline"
						onClick={() => {
							setSize({ width: String(rule.width), height: String(rule.height) });
							setLimits({ min: String(rule.minKb), max: String(rule.maxKb) });
						}}
					>
						{words.reset}
					</Button>
				)}
			</ToolPanel>
		</div>
	);
}

type Words = (typeof WORDS)[StudioLanguage];

function Result({
	done,
	rule,
	words,
	minKb,
	maxKb,
	limitsChanged,
	dim,
}: {
	done: Finished;
	rule: UploadRule;
	words: Words;
	minKb: number;
	maxKb: number;
	limitsChanged: boolean;
	dim: boolean;
}) {
	const kb = formatKb(done.bytes.length);
	const over = done.status === "over";
	const pixels = `${done.width} × ${done.height}`;
	const background = done.background && BACKGROUND[done.background];
	const pixelsOk =
		rule.pixels === null
			? null
			: rule.pixels.type === "range"
				? Math.min(done.width, done.height) >= rule.pixels.min && Math.max(done.width, done.height) <= rule.pixels.max
				: rule.pixels.type === "minimum"
					? done.width >= rule.pixels.width && done.height >= rule.pixels.height
					: rule.pixels.type === "exact"
						? done.width === rule.pixels.width && done.height === rule.pixels.height
						: null;
	return (
		<>
			<ToolPreviewFrame className={cn("flex justify-center transition-opacity", dim && "opacity-50")}>
				{/* eslint-disable-next-line @next/next/no-img-element */}
				<img
					src={done.url}
					width={done.width}
					height={done.height}
					alt={`Finished ${rule.label.toLowerCase()}, ${pixels} pixels`}
					className="h-auto max-h-72 w-auto max-w-full border border-(--color-border) object-contain"
				/>
			</ToolPreviewFrame>
			<CheckList
				okWord={words.ok}
				badWord={words.bad}
				items={[
					{ label: words.fileType, value: "JPEG", ok: true },
					{ label: words.fileSize, value: kb, ok: !over, note: limitsChanged ? words.changed(kbWindow(rule)) : undefined },
					{ label: words.pixels, value: pixels, ok: pixelsOk },
					{ label: words.dpi, value: String(rule.dpi), ok: null },
					...(background ? [{ label: words.background, ...background }] : []),
				]}
			/>
			{over && (
				<Message tone="error" title={`This picture cannot get under ${maxKb} KB at ${pixels} pixels`}>
					Even at the lowest JPEG quality it is {kb}. Enter a smaller width and height below, or a higher maximum if your form allows one.
				</Message>
			)}
			{done.status === "filled" && (
				<p className="text-xs leading-relaxed text-(--color-text-secondary)">
					The picture alone is {formatKb(done.bytes.length - done.filler)}, below the {minKb} KB minimum. {formatKb(done.filler)} of empty comment data was added
					to reach it. Photo viewers skip that data, so the picture looks the same.
				</p>
			)}
			{!over && done.quality < 40 && (
				<Message tone="warn">
					The picture had to be compressed hard to fit (JPEG quality {done.quality} of 100). Fewer pixels would look cleaner at the same KB.
				</Message>
			)}
			{done.enlarged > 1.3 && (
				<Message tone="warn">
					This part of the picture is smaller than the size asked for, so it was enlarged {done.enlarged.toFixed(1)} times and looks soft. Use a larger original if
					you have one{rule.kind === "photo" ? ", or zoom out" : ""}.
				</Message>
			)}
		</>
	);
}

/** No id on the switch: the adapter would then replace the id its hidden label points to. */
function Toggle({ label, hint, on, onChange }: { label: string; hint: string; on: boolean; onChange: (on: boolean) => void }) {
	return (
		<div className="flex items-start justify-between gap-4">
			<div>
				<p className="text-sm font-medium text-(--color-text-primary)">{label}</p>
				<p className="text-xs text-(--color-text-secondary)">{hint}</p>
			</div>
			<Switch aria-label={label} checked={on} onCheckedChange={onChange} />
		</div>
	);
}

/** The picture as it was opened, for the uploads that are fitted rather than cropped. */
function Original({ photo }: { photo: OpenedPhoto }) {
	const ref = React.useRef<HTMLCanvasElement>(null);
	const { width, height } = photo.canvas;
	const scale = Math.min(1, 900 / Math.max(width, height));
	React.useEffect(() => {
		const ctx = ref.current?.getContext("2d");
		if (!ctx || !ref.current) return;
		ctx.fillStyle = "#ffffff";
		ctx.fillRect(0, 0, ref.current.width, ref.current.height);
		ctx.drawImage(photo.canvas, 0, 0, ref.current.width, ref.current.height);
	}, [photo]);
	return (
		<ToolPreviewFrame className="flex justify-center">
			<canvas
				ref={ref}
				width={Math.max(1, Math.round(width * scale))}
				height={Math.max(1, Math.round(height * scale))}
				role="img"
				aria-label="The picture you chose"
				className="h-auto max-h-64 max-w-full object-contain"
			/>
		</ToolPreviewFrame>
	);
}
