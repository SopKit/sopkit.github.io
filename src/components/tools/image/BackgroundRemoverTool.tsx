"use client";

import { Download, FolderArchive, Loader2, Pipette, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
	ToolDropzone,
	ToolField,
	ToolFileList,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { trackToolAction } from "@/lib/analytics";
import { edgeColor, fromHex, type Rgb, removeColor, toHex } from "@/lib/image/color-key";
import { baseName, decodePhoto, makeSurface, saveBlob } from "@/lib/image/print-render";
import { drawableSize, releaseDrawable } from "@/lib/image/resize-canvas";
import ChoiceField from "../video/ChoiceField";

type Mode = "color" | "person";
type Fill = "none" | "white" | "color";

interface Settings {
	mode: Mode;
	/** Hex colour, or empty to read it from the edge of each picture. */
	key: string;
	tolerance: number;
	softness: number;
	joined: boolean;
	fill: Fill;
	fillColor: string;
}

interface Result {
	blob: Blob;
	name: string;
	width: number;
	height: number;
	/** Background colour that was removed; null for people. */
	key: Rgb | null;
	note: string;
	warning: string;
}

/** Bigger photos are scaled down, because phones run out of memory first. */
const MAX_PIXELS = 24_000_000;
const ACCEPT = "image/*,.heic,.heif";

const FILLS = [
	["none", "Transparent (PNG)"],
	["white", "White (JPG)"],
	["color", "A colour (JPG)"],
] as const;

const percent = (share: number) => `${Math.round(share * 100)}%`;

function toBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob> {
	return new Promise((resolve, reject) =>
		canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The browser could not save this picture."))), type, 0.92),
	);
}

async function openPhoto(file: File): Promise<{ canvas: HTMLCanvasElement; shrunk: boolean }> {
	const picture = await decodePhoto(file);
	const size = drawableSize(picture);
	const scale = Math.min(1, Math.sqrt(MAX_PIXELS / (size.width * size.height)));
	const { canvas, ctx } = makeSurface({ width: Math.max(1, Math.round(size.width * scale)), height: Math.max(1, Math.round(size.height * scale)) });
	ctx.drawImage(picture, 0, 0, canvas.width, canvas.height);
	releaseDrawable(picture);
	return { canvas, shrunk: scale < 1 };
}

async function cutOut(source: HTMLCanvasElement, fileName: string, settings: Settings): Promise<Result> {
	const { width, height } = source;
	const { canvas, ctx } = makeSurface({ width, height });
	ctx.drawImage(source, 0, 0);
	let key: Rgb | null = null;
	let note: string;
	let warning = "";
	if (settings.mode === "person") {
		const { personMatte } = await import("@/lib/image/person-matte");
		const { matte, share } = await personMatte(source, width, height);
		ctx.globalCompositeOperation = "destination-in";
		ctx.imageSmoothingQuality = "high";
		ctx.drawImage(matte, 0, 0, width, height);
		note = `People fill ${percent(share)} of the photo.`;
		if (share < 0.01) warning = "No person was found in this photo. For an object on a plain backdrop, use Plain colour.";
	} else {
		const pixels = ctx.getImageData(0, 0, width, height);
		const edge = edgeColor(pixels);
		key = fromHex(settings.key) ?? edge.color;
		const cleared = removeColor(pixels, { key, tolerance: settings.tolerance, softness: settings.softness, joined: settings.joined });
		ctx.putImageData(pixels, 0, 0);
		note = `${percent(cleared)} of the picture is now transparent.`;
		if (cleared < 0.005) warning = "Almost nothing was removed. Pick the background colour from the original, or raise Colour range.";
		else if (cleared > 0.995) warning = "Almost everything was removed. Lower Colour range, or pick another colour.";
		else if (!settings.key && edge.even < 0.6) warning = "The edge of this picture is not one plain colour, so parts of the background will stay. For a photo of a person, use Person.";
	}
	if (settings.fill !== "none") {
		ctx.globalCompositeOperation = "destination-over";
		ctx.fillStyle = settings.fill === "white" ? "#ffffff" : (toHex(fromHex(settings.fillColor) ?? [255, 255, 255]));
		ctx.fillRect(0, 0, width, height);
	}
	const isClear = settings.fill === "none";
	return {
		blob: await toBlob(canvas, isClear ? "image/png" : "image/jpeg"),
		name: `${baseName(fileName)}-${isClear ? "no-background.png" : "new-background.jpg"}`,
		width,
		height,
		key,
		note,
		warning,
	};
}

const DEFAULTS: Settings = { mode: "color", key: "", tolerance: 12, softness: 8, joined: true, fill: "none", fillColor: "#dbe7f5" };

/** `whiteOnly` is the page about white backgrounds: the colour is fixed and white inside the shape goes too. */
export default function BackgroundRemoverTool({ whiteOnly = false }: { whiteOnly?: boolean }) {
	const toolId = whiteOnly ? "remove-white-background" : "background-remover";
	const defaults: Settings = whiteOnly ? { ...DEFAULTS, key: "#ffffff", joined: false } : DEFAULTS;
	const [files, setFiles] = useState<File[]>([]);
	const [active, setActive] = useState(0);
	const [settings, setSettings] = useState<Settings>(defaults);
	const [source, setSource] = useState<{ file: File; canvas: HTMLCanvasElement; url: string; shrunk: boolean } | null>(null);
	const [result, setResult] = useState<(Result & { url: string }) | null>(null);
	const [working, setWorking] = useState("");
	const [error, setError] = useState("");
	const urls = useRef(new Set<string>());
	const file = files[Math.min(active, files.length - 1)];

	const change = (patch: Partial<Settings>) => setSettings((old) => ({ ...old, ...patch }));
	const makeUrl = useCallback((blob: Blob) => {
		const url = URL.createObjectURL(blob);
		urls.current.add(url);
		return url;
	}, []);
	const dropUrl = useCallback((url: string) => {
		URL.revokeObjectURL(url);
		urls.current.delete(url);
	}, []);

	useEffect(() => {
		const made = urls.current;
		return () => {
			for (const url of made) URL.revokeObjectURL(url);
			made.clear();
			void import("@/lib/image/person-matte").then(({ closePersonModel }) => closePersonModel());
		};
	}, []);

	useEffect(() => {
		let isCurrent = true;
		setError("");
		if (!file) {
			setSource(null);
			setResult(null);
			return;
		}
		setWorking("Opening the picture");
		openPhoto(file)
			.then(async ({ canvas, shrunk }) => {
				const url = makeUrl(await toBlob(canvas, "image/webp"));
				if (!isCurrent) return dropUrl(url);
				setSource((old) => {
					if (old) dropUrl(old.url);
					return { file, canvas, url, shrunk };
				});
			})
			.catch((reason: Error) => {
				if (!isCurrent) return;
				setError(reason.message);
				setSource(null);
				setResult(null);
				setWorking("");
			});
		return () => {
			isCurrent = false;
		};
	}, [file, makeUrl, dropUrl]);

	useEffect(() => {
		if (!source) return;
		let isCurrent = true;
		setWorking(settings.mode === "person" ? "Finding the person" : "Removing the background");
		const timer = setTimeout(() => {
			cutOut(source.canvas, source.file.name, settings)
				.then((made) => {
					if (!isCurrent) return;
					const url = makeUrl(made.blob);
					setResult((old) => {
						if (old) dropUrl(old.url);
						return { ...made, url };
					});
					setError("");
					trackToolAction(toolId, "complete");
				})
				.catch((reason: Error) => {
					if (!isCurrent) return;
					setResult(null);
					setError(settings.mode === "person" ? `The person model did not run: ${reason.message} Check your connection and try again, or use Plain colour.` : reason.message);
				})
				.finally(() => {
					if (isCurrent) setWorking("");
				});
		}, 180);
		return () => {
			isCurrent = false;
			clearTimeout(timer);
		};
	}, [source, settings, makeUrl, dropUrl, toolId]);

	const pickFrom = (event: React.MouseEvent<HTMLElement>) => {
		if (!source) return;
		const box = event.currentTarget.getBoundingClientRect();
		// Keyboard clicks carry no position; the colour box next to the picture is the way in for those.
		if (event.detail === 0) return;
		const x = Math.min(source.canvas.width - 1, Math.max(0, Math.floor(((event.clientX - box.left) / box.width) * source.canvas.width)));
		const y = Math.min(source.canvas.height - 1, Math.max(0, Math.floor(((event.clientY - box.top) / box.height) * source.canvas.height)));
		const at = source.canvas.getContext("2d")?.getImageData(x, y, 1, 1).data;
		if (at) change({ key: toHex([at[0], at[1], at[2]]) });
	};

	const downloadAll = async () => {
		setError("");
		try {
			const { makeZip } = await import("@/lib/files/zip-write");
			const zipped: { path: string; file: Blob }[] = [];
			for (const [index, item] of files.entries()) {
				setWorking(`Picture ${index + 1} of ${files.length}`);
				const { canvas } = await openPhoto(item);
				const made = await cutOut(canvas, item.name, settings);
				zipped.push({ path: `${String(index + 1).padStart(2, "0")}-${made.name}`, file: made.blob });
			}
			saveBlob(await makeZip(zipped), "no-background.zip");
			trackToolAction(toolId, "download", { format: "zip" });
		} catch (reason) {
			setError(reason instanceof Error ? reason.message : String(reason));
		}
		setWorking("");
	};

	const shownKey = settings.key || (result?.key ? toHex(result.key) : "#ffffff");
	const isColor = settings.mode === "color";

	return (
		<ToolShell>
			<ToolPanel>
				{!whiteOnly && (
					<ToolModeTabs
						ariaLabel="What to keep"
						value={settings.mode}
						onChange={(value) => change({ mode: value as Mode })}
						tabs={[
							{ value: "color", label: "Plain colour" },
							{ value: "person", label: "Person" },
						]}
					/>
				)}
				<p className="text-sm text-(--color-text-secondary)">
					{whiteOnly
						? "Clears white and near-white, also inside letters and rings, and saves a transparent PNG."
						: isColor
							? "Clears one plain backdrop, such as a white sheet or a painted wall. The colour is read from the edge of your picture."
							: "A small AI model finds people and clears everything else. The first photo loads about 3.6 MB from this site; the photo itself is not sent anywhere."}
				</p>
				<ToolDropzone
					title="Drop pictures here or click to browse"
					subtitle="JPG, PNG, WebP or HEIC, one or several"
					accept={ACCEPT}
					multiple
					onFiles={(incoming) => {
						setActive(files.length);
						setFiles([...files, ...incoming]);
					}}
				/>
				<ToolFileList files={files} ordered={false} disabled={false} onChange={(next) => setFiles(next)} />
				{files.length > 1 && (
					<ChoiceField
						id="bg-active"
						label="Picture on screen"
						hint="The settings below apply to every picture."
						value={String(Math.min(active, files.length - 1))}
						onChange={(value) => setActive(Number(value))}
						options={files.map((item, index) => [String(index), `${index + 1}. ${item.name}`] as const)}
					/>
				)}
			</ToolPanel>

			{error && (
				<div role="alert" className="rounded-(--radius-container) border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
					{error}
				</div>
			)}

			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<div className="flex flex-wrap items-center justify-between gap-2">
							<ToolSectionTitle title="Result" />
							<span role="status" className="flex items-center gap-2 text-xs text-(--color-text-secondary)">
								{working ? (
									<>
										<Loader2 aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" />
										{working}
									</>
								) : (
									result && `${result.width} × ${result.height} px. ${result.note}`
								)}
							</span>
						</div>
						<ToolPreviewFrame className="sopkit-checker flex min-h-56 items-center justify-center p-3">
							{result ? (
								// eslint-disable-next-line @next/next/no-img-element
								<img src={result.url} alt={`${result.name}, background removed`} className="max-h-[26rem] max-w-full object-contain" />
							) : (
								<p className="rounded-(--radius-element) bg-(--color-background-card) px-3 py-2 text-sm text-(--color-text-secondary)">
									{working || "The cutout appears here. The squares show where it is transparent."}
								</p>
							)}
						</ToolPreviewFrame>
						{result?.warning && (
							<p role="status" className="rounded-(--radius-element) border border-amber-500/50 bg-amber-500/10 px-3 py-2 text-sm">
								{result.warning}
							</p>
						)}
						{source?.shrunk && <p className="text-xs text-(--color-text-secondary)">This picture was reduced to 24 megapixels.</p>}
						<div className="flex flex-wrap gap-2">
							<Button
								type="button"
								disabled={!result || Boolean(working)}
								onClick={() => {
									if (!result) return;
									saveBlob(result.blob, result.name);
									trackToolAction(toolId, "download");
								}}
							>
								<Download aria-hidden="true" className="h-4 w-4" />
								Download
							</Button>
							{files.length > 1 && (
								<Button type="button" variant="outline" disabled={Boolean(working)} onClick={() => void downloadAll()}>
									<FolderArchive aria-hidden="true" className="h-4 w-4" />
									{`Download all ${files.length} (ZIP)`}
								</Button>
							)}
						</div>
					</ToolPanel>
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Settings" />
						{isColor && (
							<>
								{!whiteOnly && (
									<ToolField label="Background colour" htmlFor="bg-key" hint={settings.key ? "You chose this colour." : "Read from the edge of the picture."}>
										<div id="bg-key-group" className="flex flex-wrap items-center gap-2">
											<input
												id="bg-key"
												type="color"
												value={toHex(fromHex(shownKey) ?? [255, 255, 255])}
												onChange={(event) => change({ key: event.target.value })}
												className="h-11 w-14 shrink-0 cursor-pointer rounded-(--radius-element) border border-(--color-border) bg-(--color-background-surface) p-1"
											/>
											<span className="font-mono text-sm">{shownKey}</span>
											{settings.key && (
												<Button type="button" variant="outline" size="sm" onClick={() => change({ key: "" })}>
													Read again
												</Button>
											)}
										</div>
									</ToolField>
								)}
								<div className="space-y-2">
									<Label htmlFor="bg-range">Colour range: {settings.tolerance}%</Label>
									<Slider id="bg-range" aria-label="Colour range" min={1} max={60} value={[settings.tolerance]} onValueChange={([value]) => change({ tolerance: value })} />
									<p className="text-xs text-(--color-text-secondary)">Higher also clears shadows and creases.</p>
								</div>
								<div className="space-y-2">
									<Label htmlFor="bg-soft">Soft edge: {settings.softness}%</Label>
									<Slider id="bg-soft" aria-label="Soft edge" min={0} max={40} value={[settings.softness]} onValueChange={([value]) => change({ softness: value })} />
								</div>
								<div className="flex items-center justify-between gap-3">
									<Label htmlFor="bg-inside">{whiteOnly ? "Clear white inside the shape too" : "Clear the same colour inside the shape too"}</Label>
									<Switch id="bg-inside" checked={!settings.joined} onCheckedChange={(checked) => change({ joined: !checked })} />
								</div>
							</>
						)}
						<ChoiceField
							id="bg-fill"
							label="New background"
							value={settings.fill}
							onChange={(value) => change({ fill: value as Fill })}
							options={whiteOnly ? FILLS.filter(([value]) => value !== "white") : FILLS}
						/>
						{settings.fill === "color" && (
							<ToolField label="New background colour" htmlFor="bg-fill-color">
								<Input
									id="bg-fill-color"
									type="color"
									value={settings.fillColor}
									onChange={(event) => change({ fillColor: event.target.value })}
									className="h-11 w-20 cursor-pointer p-1"
								/>
							</ToolField>
						)}
						<Button type="button" variant="outline" size="sm" onClick={() => setSettings({ ...defaults, mode: settings.mode })}>
							<RotateCcw aria-hidden="true" className="h-4 w-4" />
							Default settings
						</Button>
					</ToolPanel>
					{source && (
						<ToolPanel>
							<ToolSectionTitle
								title="Original"
								subtitle={isColor && !whiteOnly ? "Click a spot on the background to remove that colour instead." : undefined}
							/>
							<ToolPreviewFrame className="flex justify-center p-3">
								{isColor && !whiteOnly ? (
									<button
										type="button"
										onClick={pickFrom}
										aria-label="Pick the background colour from the original picture"
										className="relative cursor-crosshair focus-visible:outline-2 focus-visible:outline-(--color-accent)"
									>
										{/* eslint-disable-next-line @next/next/no-img-element */}
										<img src={source.url} alt="" className="block max-h-72 max-w-full" />
										<Pipette aria-hidden="true" className="absolute right-2 top-2 h-7 w-7 rounded-(--radius-full) bg-(--color-background-card) p-1.5" />
									</button>
								) : (
									// eslint-disable-next-line @next/next/no-img-element
									<img src={source.url} alt="The picture before the change" className="block max-h-72 max-w-full" />
								)}
							</ToolPreviewFrame>
						</ToolPanel>
					)}
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
