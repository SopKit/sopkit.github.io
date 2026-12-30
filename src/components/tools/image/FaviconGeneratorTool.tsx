"use client";

import { Check, Copy, Download, FolderArchive } from "lucide-react";
import { useEffect, useRef, useState } from "react";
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
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { trackToolAction } from "@/lib/analytics";
import { buildIco, firstCharacters, fitInside, headTags, ICO_SIZES, PNG_FILES, webManifest } from "@/lib/image/favicon";
import { decodePhoto, saveBlob } from "@/lib/image/print-render";
import { drawableSize, releaseDrawable } from "@/lib/image/resize-canvas";

const TOOL_ID = "favicon-generator";
type Mode = "image" | "text" | "emoji";
interface Logo {
	name: string;
	canvas: HTMLCanvasElement;
	/** The original bytes when the logo is an SVG, so the set can include it unchanged. */
	svg: File | null;
}
interface Look {
	mode: Mode;
	text: string;
	emoji: string;
	logo: Logo | null;
	background: string;
	foreground: string;
	filled: boolean;
	corners: number;
	scale: number;
	padding: number;
}

const EMOJI = ["🚀", "🔥", "⚡", "💡", "🎨", "📚", "🍕", "🌱"];

/** Draws the icon at its final size. A home-screen icon is always filled to the corners: the phone cuts its own shape. */
function draw(canvas: HTMLCanvasElement, side: number, look: Look, forHomeScreen = false): void {
	canvas.width = side;
	canvas.height = side;
	const ctx = canvas.getContext("2d");
	if (!ctx) return;
	ctx.imageSmoothingQuality = "high";
	if (look.filled || forHomeScreen) {
		ctx.fillStyle = look.filled ? look.background : "#ffffff";
		ctx.beginPath();
		ctx.roundRect(0, 0, side, side, forHomeScreen ? 0 : (look.corners / 100) * side);
		ctx.fill();
	}
	if (look.mode === "image") {
		if (!look.logo) return;
		const { canvas: source } = look.logo;
		const box = fitInside(source.width, source.height, side, forHomeScreen ? Math.max(8, look.padding) : look.padding);
		if (!look.filled && !forHomeScreen && look.corners > 0) {
			ctx.beginPath();
			ctx.roundRect(box.x, box.y, box.width, box.height, (look.corners / 100) * Math.min(box.width, box.height));
			ctx.clip();
		}
		// Halving first keeps a large logo smooth at 16 pixels.
		let from = source;
		while (from.width > box.width * 2 && from.height > box.height * 2 && from.width > 2 && from.height > 2) {
			const half = document.createElement("canvas");
			half.width = Math.ceil(from.width / 2);
			half.height = Math.ceil(from.height / 2);
			const step = half.getContext("2d");
			if (!step) break;
			step.imageSmoothingQuality = "high";
			step.drawImage(from, 0, 0, half.width, half.height);
			from = half;
		}
		ctx.drawImage(from, box.x, box.y, box.width, box.height);
		return;
	}
	const label = look.mode === "emoji" ? firstCharacters(look.emoji, 1) : firstCharacters(look.text, 3);
	if (!label) return;
	const height = (look.scale / 100) * side;
	ctx.font = look.mode === "emoji" ? `${height}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif` : `bold ${height}px system-ui, sans-serif`;
	ctx.fillStyle = look.foreground;
	ctx.textAlign = "center";
	ctx.textBaseline = "alphabetic";
	// Centre the ink itself: line metrics leave most letters and emoji too low or too high.
	const { actualBoundingBoxAscent: up, actualBoundingBoxDescent: down, width } = ctx.measureText(label);
	const squeeze = Math.min(1, (side * 0.92) / Math.max(1, width));
	ctx.translate(side / 2, side / 2);
	ctx.scale(squeeze, squeeze);
	ctx.fillText(label, 0, (up - down) / 2);
}

async function pngBytes(side: number, look: Look, forHomeScreen = false): Promise<Uint8Array> {
	const canvas = document.createElement("canvas");
	draw(canvas, side, look, forHomeScreen);
	const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
	if (!blob) throw new Error("The browser could not save the icon.");
	return new Uint8Array(await blob.arrayBuffer());
}

function IconPreview({ side, look, label, forHomeScreen = false }: { side: number; look: Look; label: string; forHomeScreen?: boolean }) {
	const ref = useRef<HTMLCanvasElement>(null);
	useEffect(() => {
		if (ref.current) draw(ref.current, side, look, forHomeScreen);
	}, [side, look, forHomeScreen]);
	return <canvas ref={ref} role="img" aria-label={label} className="shrink-0" />;
}

function ColorField({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (value: string) => void }) {
	return (
		<ToolField label={label} htmlFor={id}>
			<div id={`${id}-group`} className="flex items-center gap-2">
				<input
					id={id}
					type="color"
					value={value}
					onChange={(event) => onChange(event.target.value)}
					className="h-11 w-14 shrink-0 cursor-pointer rounded-(--radius-element) border border-(--color-border) bg-(--color-background-surface) p-1"
				/>
				<span className="font-mono text-sm">{value}</span>
			</div>
		</ToolField>
	);
}

export default function FaviconGeneratorTool() {
	const [look, setLook] = useState<Look>({
		mode: "text",
		text: "S",
		emoji: "🚀",
		logo: null,
		background: "#2563eb",
		foreground: "#ffffff",
		filled: true,
		corners: 20,
		scale: 68,
		padding: 0,
	});
	const [siteName, setSiteName] = useState("My site");
	const [error, setError] = useState("");
	const [working, setWorking] = useState(false);
	const [copied, setCopied] = useState(false);
	const change = (patch: Partial<Look>) => setLook((old) => ({ ...old, ...patch }));

	const isReady = look.mode === "image" ? look.logo !== null : (look.mode === "text" ? look.text : look.emoji).trim() !== "";
	const svg = look.mode === "image" && !look.filled && look.corners === 0 && look.padding === 0 ? (look.logo?.svg ?? null) : null;
	const tags = headTags({ svg: svg !== null });

	const openLogo = async (file: File) => {
		setError("");
		try {
			const picture = await decodePhoto(file);
			const size = drawableSize(picture);
			const isSvg = file.type === "image/svg+xml";
			// An SVG has no pixels of its own: draw it large, once, and scale down from there.
			const side = Math.max(size.width, size.height) || 512;
			const scale = isSvg ? 1024 / side : Math.min(1, 1024 / side);
			const canvas = document.createElement("canvas");
			canvas.width = Math.max(1, Math.round((size.width || 512) * scale));
			canvas.height = Math.max(1, Math.round((size.height || 512) * scale));
			const ctx = canvas.getContext("2d");
			if (!ctx) throw new Error("The browser could not open a drawing surface.");
			ctx.imageSmoothingQuality = "high";
			ctx.drawImage(picture, 0, 0, canvas.width, canvas.height);
			releaseDrawable(picture);
			change({ mode: "image", logo: { name: file.name, canvas, svg: isSvg ? file : null }, filled: false, corners: 0 });
			if (!isSvg && side < 180) setError(`${file.name} is only ${size.width} × ${size.height} px, so the larger icons will look soft. Use a logo of 512 px or an SVG if you have one.`);
		} catch (reason) {
			setError(reason instanceof Error ? reason.message : String(reason));
		}
	};

	const makeIco = async () => buildIco(await Promise.all(ICO_SIZES.map(async (size) => ({ size, png: await pngBytes(size, look) }))));

	const run = async (job: () => Promise<void>) => {
		setWorking(true);
		setError("");
		try {
			await job();
		} catch (reason) {
			setError(reason instanceof Error ? reason.message : String(reason));
		}
		setWorking(false);
	};

	const downloadIco = () =>
		run(async () => {
			saveBlob(new Blob([(await makeIco()) as BlobPart], { type: "image/x-icon" }), "favicon.ico");
			trackToolAction(TOOL_ID, "download", { format: "ico" });
		});

	const downloadSet = () =>
		run(async () => {
			const { makeZip } = await import("@/lib/files/zip-write");
			const files: { path: string; file: Blob }[] = [{ path: "favicon.ico", file: new Blob([(await makeIco()) as BlobPart]) }];
			for (const { name, size } of PNG_FILES) files.push({ path: name, file: new Blob([(await pngBytes(size, look, name === "apple-touch-icon.png")) as BlobPart]) });
			if (svg) files.push({ path: "favicon.svg", file: svg });
			files.push({ path: "site.webmanifest", file: new Blob([webManifest(siteName, look.filled ? look.background : "#ffffff")]) }, { path: "head-tags.html", file: new Blob([`${tags}\n`]) });
			saveBlob(await makeZip(files), "favicon-set.zip");
			trackToolAction(TOOL_ID, "download", { format: "zip" });
		});

	const copyTags = async () => {
		try {
			await navigator.clipboard.writeText(tags);
			setCopied(true);
			setTimeout(() => setCopied(false), 1800);
			trackToolAction(TOOL_ID, "copy");
		} catch {
			setError("The browser blocked the clipboard. Select the tags and copy them by hand.");
		}
	};

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolModeTabs
							ariaLabel="Make the icon from"
							value={look.mode}
							onChange={(value) => change({ mode: value as Mode, ...(value !== "image" && look.mode === "image" ? { filled: true, corners: 20 } : {}) })}
							tabs={[
								{ value: "text", label: "Letters" },
								{ value: "emoji", label: "Emoji" },
								{ value: "image", label: "Image" },
							]}
						/>
						{look.mode === "text" && (
							<ToolField label="Letters (up to 3)" value={look.text} maxLength={12} onChange={(event) => change({ text: event.target.value })} hint="One letter stays readable at 16 pixels. Three rarely do." />
						)}
						{look.mode === "emoji" && (
							<div className="space-y-3">
								<ToolField label="Emoji" value={look.emoji} onChange={(event) => change({ emoji: event.target.value })} hint="It is drawn with this device's own emoji, and the picture is saved, so it looks the same for every visitor." />
								<div className="flex flex-wrap gap-2">
									{EMOJI.map((item) => (
										<Button key={item} type="button" variant="outline" size="sm" aria-label={`Use ${item}`} aria-pressed={look.emoji === item} onClick={() => change({ emoji: item })}>
											{item}
										</Button>
									))}
								</div>
							</div>
						)}
						{look.mode === "image" && (
							<div className="space-y-3">
								<ToolDropzone
									title={look.logo ? "Drop another logo or click to browse" : "Drop your logo or click to browse"}
									subtitle="SVG, or a PNG, JPG or WebP of 512 px or more"
									accept="image/*"
									onFiles={([file]) => void openLogo(file)}
								/>
								{look.logo && (
									<ToolFileBar>
										<span className="min-w-0 truncate text-sm">{look.logo.name}</span>
									</ToolFileBar>
								)}
							</div>
						)}
						<div className="flex items-center justify-between gap-3">
							<Label htmlFor="fav-filled">Coloured background</Label>
							<Switch id="fav-filled" checked={look.filled} onCheckedChange={(filled) => change({ filled })} />
						</div>
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							{look.filled && <ColorField id="fav-back" label="Background" value={look.background} onChange={(background) => change({ background })} />}
							{look.mode === "text" && <ColorField id="fav-front" label="Letter colour" value={look.foreground} onChange={(foreground) => change({ foreground })} />}
						</div>
						<div className="space-y-2">
							<Label htmlFor="fav-corners">Rounded corners: {look.corners}%</Label>
							<Slider id="fav-corners" aria-label="Rounded corners" min={0} max={50} value={[look.corners]} onValueChange={([corners]) => change({ corners })} />
						</div>
						{look.mode === "image" ? (
							<div className="space-y-2">
								<Label htmlFor="fav-padding">Space around the logo: {look.padding}%</Label>
								<Slider id="fav-padding" aria-label="Space around the logo" min={0} max={30} value={[look.padding]} onValueChange={([padding]) => change({ padding })} />
							</div>
						) : (
							<div className="space-y-2">
								<Label htmlFor="fav-scale">Size: {look.scale}%</Label>
								<Slider id="fav-scale" aria-label="Size" min={30} max={100} value={[look.scale]} onValueChange={([scale]) => change({ scale })} />
							</div>
						)}
						<ToolField label="Site name (for the manifest)" value={siteName} maxLength={60} onChange={(event) => setSiteName(event.target.value)} />
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Preview at real size" />
						{isReady ? (
							<>
								{[
									["bg-white text-neutral-900", "light"],
									["bg-neutral-800 text-white", "dark"],
								].map(([colors, name]) => (
									<div key={name} className={`flex items-center gap-2 rounded-(--radius-element) border border-(--color-border) px-3 py-2 text-xs ${colors}`}>
										<IconPreview side={16} look={look} label={`Icon in a ${name} browser tab`} />
										<span className="truncate">{siteName || "My site"}</span>
									</div>
								))}
								<ToolPreviewFrame className="sopkit-checker flex flex-wrap items-end justify-center gap-4 p-4">
									{[16, 32, 48, 96].map((side) => (
										<IconPreview key={side} side={side} look={look} label={`${side} pixel icon`} />
									))}
								</ToolPreviewFrame>
								<div className="flex items-center gap-3">
									<div className="shrink-0 overflow-hidden rounded-[22%] border border-(--color-border) [&>canvas]:h-16 [&>canvas]:w-16">
										<IconPreview side={180} look={look} label="Home screen icon" forHomeScreen />
									</div>
									<p className="text-xs text-(--color-text-secondary)">Home screen icon. It has no see-through parts or round corners of its own, because the phone cuts the shape.</p>
								</div>
							</>
						) : (
							<p className="text-sm text-(--color-text-secondary)">{look.mode === "image" ? "Add a logo to see it at every size." : "Type something to see the icon."}</p>
						)}
						{error && (
							<div role="alert" className="rounded-(--radius-element) border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
								{error}
							</div>
						)}
						<div className="flex flex-wrap gap-2">
							<Button type="button" disabled={!isReady || working} onClick={() => void downloadSet()}>
								<FolderArchive aria-hidden="true" className="h-4 w-4" />
								Download set (ZIP)
							</Button>
							<Button type="button" variant="outline" disabled={!isReady || working} onClick={() => void downloadIco()}>
								<Download aria-hidden="true" className="h-4 w-4" />
								favicon.ico only
							</Button>
						</div>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>

			<ToolPanel>
				<div className="flex flex-wrap items-center justify-between gap-2">
					<ToolSectionTitle title="Paste this into the head of your page" subtitle="Unzip the set into the top folder of your site first." />
					<Button type="button" variant="outline" size="sm" onClick={() => void copyTags()}>
						{copied ? <Check aria-hidden="true" className="h-4 w-4" /> : <Copy aria-hidden="true" className="h-4 w-4" />}
						{copied ? "Copied" : "Copy tags"}
					</Button>
				</div>
				<pre className="overflow-x-auto rounded-(--radius-element) border border-(--color-border) bg-(--color-background-muted) p-3 font-mono text-xs leading-relaxed">{tags}</pre>
				<ul className="grid grid-cols-1 gap-x-6 gap-y-1 text-xs text-(--color-text-secondary) sm:grid-cols-2">
					<li>favicon.ico: {ICO_SIZES.join(", ")} px in one file</li>
					{svg && <li>favicon.svg: your own file, unchanged</li>}
					{PNG_FILES.map((file) => (
						<li key={file.name}>{`${file.name}: ${file.use.toLowerCase()}`}</li>
					))}
					<li>site.webmanifest: name and icons for an installed app</li>
				</ul>
			</ToolPanel>
		</ToolShell>
	);
}
