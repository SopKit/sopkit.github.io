"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Download, FolderArchive, ImageIcon, Palette, RotateCcw, Trash2, Type } from "lucide-react";
import {
	DS,
	ToolDropzone,
	ToolField,
	ToolFileBar,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { trackToolAction } from "@/lib/analytics";
import { baseName, decodePhoto, looksLikeImage, saveBlob } from "@/lib/image/print-render";
import { drawableSize, errorMessage, releaseDrawable } from "@/lib/image/resize-canvas";
import { type Design, drawSocial, EXTENSION, type Picture, renderSocial, type SavedImage, type SaveFormat } from "@/lib/image/social-draw";
import {
	CENTRED,
	EDITORS,
	type EditorSetup,
	type Guide,
	type Level,
	MAX_PHOTO_ZOOM,
	moveOnCanvas,
	type PhotoView,
	placeOnCanvas,
	type Side,
	type SocialSize,
	socialSize,
} from "@/lib/image/social-sizes";

const PREVIEW_PIXELS = 1200;
const SMALL_PREVIEWS = [96, 40];
const SELECT_CLASS =
	"block h-11 w-full min-w-0 rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) px-3 text-base sm:text-sm text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-(--color-accent)";

interface NamedPicture extends Picture {
	name: string;
}

const startingDesign = (setup: EditorSetup): Design => ({
	headline: setup.headline,
	subtitle: setup.subtitle,
	textScale: 1,
	side: setup.side,
	level: setup.level,
	textColor: "#ffffff",
	outline: Boolean(setup.outline),
	background: setup.mode === "resize" ? "#ffffff" : "#1d2b53",
	glow: setup.mode === "resize" ? null : "#3f7cc4",
	behind: "blur",
	shade: 50,
	view: CENTRED,
	round: false,
});

const DASHED: React.CSSProperties = { borderColor: "currentColor", borderStyle: "dashed" };
const STRIPED: React.CSSProperties = {
	borderColor: "currentColor",
	background: "repeating-linear-gradient(135deg, currentColor 0 2px, transparent 2px 5px)",
};

const megabytes = (bytes: number) =>
	bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024)).toLocaleString("en-US")} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

function GuideShape({ guide, size, hatch }: { guide: Guide; size: SocialSize; hatch: string }) {
	const isCovered = guide.kind === "covered";
	const line = Math.max(size.width, size.height) / 300;
	const shared = {
		fill: isCovered ? `url(#${hatch})` : "none",
		stroke: "#ffffff",
		strokeWidth: line,
		strokeDasharray: isCovered ? undefined : `${line * 5} ${line * 3}`,
		style: { filter: "drop-shadow(0 0 2px #000)" },
	};
	return guide.shape === "circle" ? (
		<circle cx={guide.x + guide.width / 2} cy={guide.y + guide.height / 2} r={guide.width / 2 - line / 2} {...shared} />
	) : (
		<rect x={guide.x + line / 2} y={guide.y + line / 2} width={guide.width - line} height={guide.height - line} {...shared} />
	);
}

function Range({
	label,
	shown,
	...input
}: { label: string; shown: string } & React.InputHTMLAttributes<HTMLInputElement>) {
	const id = useId();
	return (
		<div className="space-y-1.5">
			<label htmlFor={id} className="flex justify-between gap-3 text-sm font-medium">
				<span>{label}</span>
				<span className="tabular-nums text-(--color-text-secondary)">{shown}</span>
			</label>
			<input
				id={id}
				type="range"
				className="h-8 w-full cursor-pointer accent-(--color-text-primary) disabled:cursor-default disabled:opacity-50"
				{...input}
			/>
		</div>
	);
}

/**
 * One editor for all social image pages. The page's slug picks the sizes,
 * guides and starting text in src/lib/image/social-sizes.ts.
 */
export default function SocialImageEditor({ tool }: { tool: { id: string; slug: string } }) {
	const setup = EDITORS[tool.slug] ?? EDITORS["social-image-maker"];
	const { mode } = setup;
	const [sizeId, setSizeId] = useState(setup.sizes[0]);
	const [design, setDesign] = useState(() => startingDesign(setup));
	const [photo, setPhoto] = useState<NamedPicture | null>(null);
	const [format, setFormat] = useState<SaveFormat>("JPEG");
	const [showGuides, setShowGuides] = useState(true);
	const [textFits, setTextFits] = useState(true);
	const [isBusy, setIsBusy] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState("");
	const [status, setStatus] = useState("");
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const smallRefs = useRef<(HTMLCanvasElement | null)[]>([]);
	const photoRef = useRef<NamedPicture | null>(null);
	const drag = useRef<{ x: number; y: number } | null>(null);
	const loadId = useRef(0);
	const headlineId = useId();
	const guidesId = useId();
	const outlineId = useId();
	const helpId = useId();
	const hatch = `hatch-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

	const size = socialSize(sizeId);
	const change = (patch: Partial<Design>) => {
		setDesign((current) => ({ ...current, ...patch }));
		setStatus("");
	};

	useEffect(
		() => () => {
			loadId.current++;
			if (photoRef.current) releaseDrawable(photoRef.current.image);
		},
		[],
	);

	// A resizer without a photo shows the empty canvas with its size, and initials step aside for a photo.
	const needsPhoto = mode === "resize" && !photo;
	const drawn: Design = needsPhoto
		? { ...design, headline: `${size.width} × ${size.height}`, subtitle: "Your photo goes here", background: "#33415c" }
		: mode !== "design" && photo
			? { ...design, headline: "", subtitle: "" }
			: design;
	const finalFormat: SaveFormat = design.round ? "PNG" : format;

	useEffect(() => {
		const scale = Math.min(1, PREVIEW_PIXELS / Math.max(size.width, size.height));
		const element = canvasRef.current;
		const ctx = element?.getContext("2d");
		if (!element || !ctx) return;
		element.width = Math.round(size.width * scale);
		element.height = Math.round(size.height * scale);
		setTextFits(drawSocial(ctx, size, photo, drawn, scale).textFits);
		for (const [index, side] of SMALL_PREVIEWS.entries()) {
			const small = smallRefs.current[index]?.getContext("2d");
			if (small) drawSocial(small, size, photo, { ...drawn, round: true }, (side * 2) / size.width);
		}
		// `drawn` is rebuilt on every render from exactly these values.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [size, photo, design, needsPhoto]);

	const openFiles = async ([file]: File[]) => {
		if (!file) return;
		const id = ++loadId.current;
		setStatus("");
		if (!looksLikeImage(file)) {
			setError(`${file.name} is not a picture. Choose a JPG, PNG, WebP or HEIC file.`);
			return;
		}
		setError("");
		setIsLoading(true);
		try {
			const image = await decodePhoto(file);
			if (id !== loadId.current) {
				releaseDrawable(image);
				return;
			}
			if (photoRef.current) releaseDrawable(photoRef.current.image);
			const next: NamedPicture = { image, name: file.name, ...drawableSize(image) };
			photoRef.current = next;
			setPhoto(next);
			change({ view: { ...CENTRED, fit: design.view.fit } });
			trackToolAction(tool.id, "start");
		} catch (reason) {
			if (id === loadId.current) setError(errorMessage(reason));
		} finally {
			if (id === loadId.current) setIsLoading(false);
		}
	};

	const removePhoto = () => {
		loadId.current++;
		if (photoRef.current) releaseDrawable(photoRef.current.image);
		photoRef.current = null;
		setPhoto(null);
		setStatus("");
	};

	const reset = () => {
		removePhoto();
		setDesign(startingDesign(setup));
		setSizeId(setup.sizes[0]);
		setFormat("JPEG");
		setShowGuides(true);
		setError("");
	};

	const move = (dx: number, dy: number) => {
		if (!photo) return;
		const perPixel = size.width / (canvasRef.current?.getBoundingClientRect().width || size.width);
		setDesign((current) => ({ ...current, view: moveOnCanvas(photo, size, current.view, dx * perPixel, dy * perPixel) }));
	};
	const setView = (patch: Partial<PhotoView>) => change({ view: { ...design.view, ...patch } });

	const onKeyDown = (event: React.KeyboardEvent) => {
		const step = event.shiftKey ? 20 : 4;
		const moves: Record<string, [number, number]> = {
			ArrowLeft: [-step, 0],
			ArrowRight: [step, 0],
			ArrowUp: [0, -step],
			ArrowDown: [0, step],
		};
		if (!photo || !moves[event.key]) return;
		event.preventDefault();
		move(...moves[event.key]);
	};

	const nameFor = (target: SocialSize) =>
		`${photo && mode !== "design" ? `${baseName(photo.name)}-` : ""}${target.id}-${target.width}x${target.height}.${EXTENSION[finalFormat]}`;

	const download = async () => {
		setIsBusy(true);
		setError("");
		setStatus("");
		try {
			const saved = await renderSocial(size, photo, drawn, finalFormat);
			const name = nameFor(size);
			saveBlob(saved.blob, name);
			trackToolAction(tool.id, "download");
			setStatus(`Saved ${name}, ${size.width} × ${size.height} px, ${megabytes(saved.blob.size)}.${qualityNote(saved)}`);
			if (saved.overLimit && size.limit) {
				setError(`The file is ${megabytes(saved.blob.size)}, but ${size.limit.who}. Save it as JPEG instead.`);
			}
		} catch (reason) {
			setError(errorMessage(reason));
		} finally {
			setIsBusy(false);
		}
	};

	const downloadAll = async () => {
		setIsBusy(true);
		setError("");
		setStatus("");
		try {
			const { makeZip } = await import("@/lib/files/zip-write");
			const files: { path: string; file: Blob }[] = [];
			const tooLarge: string[] = [];
			for (const id of setup.sizes) {
				const target = socialSize(id);
				const saved = await renderSocial(target, photo, drawn, finalFormat);
				if (saved.overLimit) tooLarge.push(target.label);
				files.push({ path: nameFor(target), file: saved.blob });
			}
			if (tooLarge.length > 0) setError(`Larger than the platform accepts: ${tooLarge.join(", ")}. Save as JPEG instead.`);
			saveBlob(await makeZip(files), `${baseName(photo?.name ?? "photo")}-social-sizes.zip`);
			trackToolAction(tool.id, "download", { format: "zip" });
			setStatus(`Saved a ZIP with ${setup.sizes.length} pictures.`);
		} catch (reason) {
			setError(errorMessage(reason));
		} finally {
			setIsBusy(false);
		}
	};

	const at = photo ? placeOnCanvas(photo, size, design.view) : null;
	const isCropped = at !== null && (at.width > size.width + 0.5 || at.height > size.height + 0.5);
	const hasRoom = at !== null && (at.width < size.width - 0.5 || at.height < size.height - 0.5);
	const canMoveDown = at !== null && Math.abs(at.height - size.height) > 1;
	const hasText = mode === "design" || (mode === "avatar" && !photo);

	const photoPanel = (
		<ToolPanel>
			<ToolSectionTitle
				icon={<ImageIcon aria-hidden="true" className="h-4 w-4" />}
				title={mode === "design" ? "Photo (optional)" : "Photo"}
			/>
			{photo ? (
				<>
					<ToolFileBar>
						<span className="min-w-0 break-all">
							<strong className="text-(--color-text-primary)">{photo.name}</strong> · {photo.width} × {photo.height} px
						</span>
						<Button variant="ghost" size="sm" onClick={removePhoto}>
							<Trash2 aria-hidden="true" className="mr-1.5 h-4 w-4" />
							Remove photo
						</Button>
					</ToolFileBar>
					<div className="grid gap-4 sm:grid-cols-2">
						<ToolField label="How the photo fits">
							<select
								value={design.view.fit}
								onChange={(event) => setView({ ...CENTRED, fit: event.target.value as PhotoView["fit"] })}
								className={SELECT_CLASS}
							>
								<option value="cover">Fill the picture and crop</option>
								<option value="contain">Show the whole photo</option>
							</select>
						</ToolField>
						<Range
							label="Zoom"
							shown={`${Math.round(design.view.zoom * 100)}%`}
							min={1}
							max={MAX_PHOTO_ZOOM}
							step={0.01}
							value={design.view.zoom}
							onChange={(event) => setView({ zoom: Number(event.target.value) })}
						/>
						{hasRoom && (
							<ToolField label="Space around the photo">
								<select
									value={design.behind}
									onChange={(event) => change({ behind: event.target.value as Design["behind"] })}
									className={SELECT_CLASS}
								>
									<option value="blur">Blurred copy of the photo</option>
									<option value="color">Background color</option>
								</select>
							</ToolField>
						)}
						{mode === "design" && (
							<Range
								label="Darken the photo"
								shown={`${design.shade}%`}
								min={0}
								max={90}
								step={5}
								value={design.shade}
								onChange={(event) => change({ shade: Number(event.target.value) })}
							/>
						)}
					</div>
					{at && at.scale > 1.05 && (
						<p className="text-sm text-(--color-text-warning)">
							The photo is enlarged to {Math.round(at.scale * 100)}% to fill this size and may look soft. A larger photo
							{design.view.zoom > 1 ? " or less zoom" : ""} fixes that.
						</p>
					)}
				</>
			) : (
				<ToolDropzone
					title="Choose a photo"
					subtitle="JPG, PNG, WebP or HEIC. You can also paste one."
					accept="image/*,.heic,.heif"
					onFiles={openFiles}
					disabled={isLoading}
				/>
			)}
			{error && (
				<p role="alert" className="break-words text-sm text-(--color-text-error)">
					{error}
				</p>
			)}
		</ToolPanel>
	);

	const previewPanel = (
		<ToolPanel>
			{setup.sizes.length > 1 && (
				<ToolField label="Size">
					<select
						value={sizeId}
						onChange={(event) => {
							setSizeId(event.target.value);
							setStatus("");
						}}
						className={SELECT_CLASS}
					>
						{setup.sizes.map(socialSize).map((option) => (
							<option key={option.id} value={option.id}>
								{option.label}, {option.width} × {option.height}
							</option>
						))}
					</select>
				</ToolField>
			)}
			<div className="flex flex-wrap items-end justify-center gap-6">
				<div className="relative w-full" style={{ maxWidth: `min(100%, calc(30rem * ${size.width / size.height}))` }}>
					<canvas
						ref={canvasRef}
						width={size.width}
						height={size.height}
						style={{ aspectRatio: `${size.width} / ${size.height}` }}
						tabIndex={photo ? 0 : undefined}
						role={photo ? "application" : "img"}
						aria-label={
							photo
								? `Preview, ${size.width} by ${size.height} pixels. Drag, or use the arrow keys, to move the photo.`
								: `Preview, ${size.width} by ${size.height} pixels`
						}
						aria-describedby={helpId}
						onKeyDown={onKeyDown}
						onPointerDown={(event) => {
							if (!photo) return;
							event.currentTarget.setPointerCapture(event.pointerId);
							drag.current = { x: event.clientX, y: event.clientY };
						}}
						onPointerMove={(event) => {
							if (!drag.current) return;
							move(event.clientX - drag.current.x, event.clientY - drag.current.y);
							drag.current = { x: event.clientX, y: event.clientY };
						}}
						onPointerUp={() => {
							drag.current = null;
						}}
						onPointerCancel={() => {
							drag.current = null;
						}}
						className={`sopkit-checker block w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent) ${
							photo ? `cursor-move ${canMoveDown ? "touch-none" : "touch-pan-y"}` : ""
						}`}
					/>
					{showGuides && size.guides.length > 0 && (
						<svg
							aria-hidden="true"
							viewBox={`0 0 ${size.width} ${size.height}`}
							className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden"
						>
							<defs>
								<pattern
									id={hatch}
									width={size.width / 50}
									height={size.width / 50}
									patternUnits="userSpaceOnUse"
									patternTransform="rotate(45)"
								>
									<rect width="100%" height="100%" fill="#00000073" />
									<rect width={size.width / 200} height="100%" fill="#ffffff80" />
								</pattern>
							</defs>
							{size.guides.map((guide, index) => (
								<GuideShape key={index} guide={guide} size={size} hatch={hatch} />
							))}
						</svg>
					)}
				</div>
				{mode === "avatar" && (
					<div className="flex items-end gap-4">
						{SMALL_PREVIEWS.map((side, index) => (
							<div key={side} className="space-y-1 text-center text-xs text-(--color-text-secondary)">
								<canvas
									ref={(element) => {
										smallRefs.current[index] = element;
									}}
									width={side * 2}
									height={side * 2}
									style={{ width: side, height: side }}
									role="img"
									aria-label={`Round, ${side} pixels wide`}
									className="mx-auto block"
								/>
								{side} px
							</div>
						))}
					</div>
				)}
			</div>
			<div id={helpId} className="space-y-2 text-sm text-(--color-text-secondary)">
				{size.guides.length > 0 && (
					<ul className="space-y-1">
						{[...new Map(size.guides.map((guide) => [guide.label, guide])).values()].map((guide) => (
							<li key={guide.label} className="flex items-center gap-2">
								<span aria-hidden="true" className="h-3.5 w-6 shrink-0 border-2" style={guide.kind === "safe" ? DASHED : STRIPED} />
								<span>
									{guide.kind === "safe" ? "Dashed line" : "Striped area"}: {guide.label.charAt(0).toLowerCase() + guide.label.slice(1)}
								</span>
							</li>
						))}
					</ul>
				)}
				<p>{size.note}</p>
				{isCropped && <p>Drag the picture to choose which part of the photo stays.</p>}
			</div>
			{size.guides.length > 0 && (
				<div className="flex items-center justify-between gap-3">
					<Label htmlFor={guidesId}>Show guides (never saved in the file)</Label>
					<Switch id={guidesId} checked={showGuides} onCheckedChange={setShowGuides} />
				</div>
			)}
			{hasText && !textFits && (
				<p role="alert" className="text-sm text-(--color-text-warning)">
					The text is larger than the area that stays visible. Lower Text size or shorten it.
				</p>
			)}
		</ToolPanel>
	);

	const textPanel = hasText && (
		<ToolPanel>
			<ToolSectionTitle icon={<Type aria-hidden="true" className="h-4 w-4" />} title={mode === "avatar" ? "Initials" : "Text"} />
			{mode === "avatar" ? (
				<ToolField
					label="Initials, used when there is no photo"
					value={design.headline}
					maxLength={4}
					onChange={(event) => change({ headline: event.target.value })}
				/>
			) : (
				<>
					<div className="space-y-1.5">
						<Label htmlFor={headlineId}>Headline</Label>
						<Textarea
							id={headlineId}
							rows={2}
							value={design.headline}
							onChange={(event) => change({ headline: event.target.value })}
							className="text-base sm:text-sm"
						/>
					</div>
					<ToolField label="Second line" value={design.subtitle} onChange={(event) => change({ subtitle: event.target.value })} />
				</>
			)}
			<Range
				label="Text size"
				shown={design.textScale === 1 ? "Automatic" : `${Math.round(design.textScale * 100)}%`}
				min={0.4}
				max={1.6}
				step={0.05}
				value={design.textScale}
				onChange={(event) => change({ textScale: Number(event.target.value) })}
			/>
			{mode === "design" && (
				<div className="grid grid-cols-2 gap-4">
					<ToolField label="Align text">
						<select value={design.side} onChange={(event) => change({ side: event.target.value as Side })} className={SELECT_CLASS}>
							<option value="left">Left</option>
							<option value="center">Center</option>
							<option value="right">Right</option>
						</select>
					</ToolField>
					<ToolField label="Place text">
						<select value={design.level} onChange={(event) => change({ level: event.target.value as Level })} className={SELECT_CLASS}>
							<option value="top">Top</option>
							<option value="middle">Middle</option>
							<option value="bottom">Bottom</option>
						</select>
					</ToolField>
				</div>
			)}
		</ToolPanel>
	);

	const savePanel = (
		<ToolPanel>
			<ToolSectionTitle icon={<Palette aria-hidden="true" className="h-4 w-4" />} title="Look and file" />
			<div className="grid grid-cols-2 gap-4">
				<ToolField
					label="Background"
					type="color"
					value={design.background}
					onChange={(event) => change({ background: event.target.value })}
				/>
				{hasText && (
					<ToolField label="Text color" type="color" value={design.textColor} onChange={(event) => change({ textColor: event.target.value })} />
				)}
				{!photo && mode !== "resize" && (
					<ToolField label="Glow" type="color" value={design.glow ?? design.background} onChange={(event) => change({ glow: event.target.value })} />
				)}
			</div>
			{mode === "design" && (
				<div className="flex items-center justify-between gap-3">
					<Label htmlFor={outlineId}>Outline around the text</Label>
					<Switch id={outlineId} checked={design.outline} onCheckedChange={(outline) => change({ outline })} />
				</div>
			)}
			<div className={`space-y-4 ${DS.panel.divider}`}>
				{mode === "avatar" && (
					<ToolField label="Shape of the file" hint="Most sites round a square picture themselves.">
						<select
							value={design.round ? "round" : "square"}
							onChange={(event) => change({ round: event.target.value === "round" })}
							className={SELECT_CLASS}
						>
							<option value="square">Square</option>
							<option value="round">Circle with clear corners (PNG)</option>
						</select>
					</ToolField>
				)}
				{!design.round && (
					<ToolField label="File type" hint={size.limit ? `${size.limit.who}.` : undefined}>
						<select value={format} onChange={(event) => setFormat(event.target.value as SaveFormat)} className={SELECT_CLASS}>
							<option value="JPEG">JPEG, small file</option>
							<option value="PNG">PNG, exact colors</option>
							<option value="WebP">WebP</option>
						</select>
					</ToolField>
				)}
				<Button size="lg" className="w-full" disabled={isBusy || needsPhoto} onClick={() => void download()}>
					<Download aria-hidden="true" className="mr-2 h-4 w-4" />
					{needsPhoto ? "Choose a photo first" : `Download ${size.width} × ${size.height}`}
				</Button>
				{mode === "resize" && (
					<Button size="lg" variant="outline" className="w-full" disabled={isBusy || needsPhoto} onClick={() => void downloadAll()}>
						<FolderArchive aria-hidden="true" className="mr-2 h-4 w-4" />
						All {setup.sizes.length} sizes as ZIP
					</Button>
				)}
				<Button variant="ghost" size="sm" onClick={reset}>
					<RotateCcw aria-hidden="true" className="mr-1.5 h-4 w-4" />
					Start over
				</Button>
				<p role="status" className="break-words text-sm text-(--color-text-success)">
					{isBusy ? "Drawing the file…" : status}
				</p>
			</div>
		</ToolPanel>
	);

	return (
		<div className="space-y-6">
			{mode === "design" ? previewPanel : photoPanel}
			{mode !== "design" && previewPanel}
			{textPanel ? (
				<ToolGrid>
					<ToolGridMain>
						{textPanel}
						{mode === "design" && photoPanel}
					</ToolGridMain>
					<ToolGridSide>{savePanel}</ToolGridSide>
				</ToolGrid>
			) : (
				savePanel
			)}
		</div>
	);
}

function qualityNote(saved: SavedImage): string {
	return saved.quality !== null && saved.quality < 92 ? ` Quality was lowered to ${saved.quality}% to stay under the upload limit.` : "";
}
