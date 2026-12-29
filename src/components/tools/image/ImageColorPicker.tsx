"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, Copy, Monitor, Pipette, Trash2 } from "lucide-react";
import {
	ToolDropzone,
	ToolField,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { colorFormats, sampleColor, toHex, type PixelSource, type Rgba } from "@/lib/image/color-sample";

const SAMPLE_WIDTH = 640;
const SAMPLE_HEIGHT = 400;
/** Larger pictures are scaled down first: phones refuse canvases much above this. */
const MAX_PIXELS = 24_000_000;
const LOUPE_CELLS = 11;
const LOUPE_ZOOM = 10;
const SIZES = [
	{ value: 1, label: "Exact pixel" },
	{ value: 3, label: "3 × 3 average" },
	{ value: 5, label: "5 × 5 average" },
	{ value: 11, label: "11 × 11 average" },
];

interface EyeDropperConstructor {
	new (): { open: () => Promise<{ sRGBHex: string }> };
}

/** A small landscape so the tool can be tried before choosing a file. */
function drawSample(canvas: HTMLCanvasElement) {
	canvas.width = SAMPLE_WIDTH;
	canvas.height = SAMPLE_HEIGHT;
	const context = canvas.getContext("2d", { willReadFrequently: true });
	if (!context) return;
	const sky = context.createLinearGradient(0, 0, 0, 280);
	sky.addColorStop(0, "#1d3557");
	sky.addColorStop(0.6, "#e76f51");
	sky.addColorStop(1, "#f4a261");
	context.fillStyle = sky;
	context.fillRect(0, 0, SAMPLE_WIDTH, SAMPLE_HEIGHT);
	context.fillStyle = "#ffe8a3";
	context.beginPath();
	context.arc(440, 190, 46, 0, Math.PI * 2);
	context.fill();
	const hill = (color: string, points: number[][]) => {
		context.fillStyle = color;
		context.beginPath();
		context.moveTo(0, SAMPLE_HEIGHT);
		for (const [x, y] of points) context.lineTo(x, y);
		context.lineTo(SAMPLE_WIDTH, SAMPLE_HEIGHT);
		context.fill();
	};
	hill("#6d597a", [[0, 260], [130, 170], [250, 262], [360, 200], [500, 280], [640, 215]]);
	hill("#355070", [[0, 300], [180, 250], [330, 318], [480, 262], [640, 312]]);
	hill("#2a9d8f", [[0, 350], [220, 322], [420, 356], [640, 334]]);
}

const parseHex = (hex: string): Rgba => ({
	r: Number.parseInt(hex.slice(1, 3), 16),
	g: Number.parseInt(hex.slice(3, 5), 16),
	b: Number.parseInt(hex.slice(5, 7), 16),
	a: hex.length > 7 ? Number((Number.parseInt(hex.slice(7, 9), 16) / 255).toFixed(3)) : 1,
});

export default function ImageColorPicker() {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const loupeRef = useRef<HTMLCanvasElement>(null);
	const pixels = useRef<PixelSource | null>(null);
	const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
	const [name, setName] = useState("Sample picture");
	const [dimensions, setDimensions] = useState({ width: SAMPLE_WIDTH, height: SAMPLE_HEIGHT });
	const [size, setSize] = useState(1);
	const [position, setPosition] = useState({ x: 440, y: 190 });
	const [picked, setPicked] = useState<Rgba>({ r: 255, g: 232, b: 163, a: 1 });
	const [list, setList] = useState<string[]>([]);
	const [palette, setPalette] = useState<string[]>([]);
	const [copied, setCopied] = useState("");
	const [message, setMessage] = useState("");
	const [error, setError] = useState("");
	const [canPickScreen, setCanPickScreen] = useState(false);

	const readPixels = useCallback(async () => {
		const canvas = canvasRef.current;
		const context = canvas?.getContext("2d", { willReadFrequently: true });
		if (!canvas || !context) return;
		const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
		pixels.current = { data, width: canvas.width, height: canvas.height };
		setDimensions({ width: canvas.width, height: canvas.height });
		// The main colours come from a small copy; 160 px keeps every sizeable area.
		const scale = Math.min(1, 160 / Math.max(canvas.width, canvas.height));
		const small = document.createElement("canvas");
		small.width = Math.max(1, Math.round(canvas.width * scale));
		small.height = Math.max(1, Math.round(canvas.height * scale));
		const smallContext = small.getContext("2d", { willReadFrequently: true });
		if (!smallContext) return;
		smallContext.drawImage(canvas, 0, 0, small.width, small.height);
		const source = smallContext.getImageData(0, 0, small.width, small.height).data;
		const opaque = new Uint8ClampedArray(source.length);
		let used = 0;
		for (let at = 0; at < source.length; at += 4) {
			if (source[at + 3] < 128) continue;
			opaque.set([source[at], source[at + 1], source[at + 2], 255], used);
			used += 4;
		}
		if (used === 0) {
			setPalette([]);
			return;
		}
		const { quantize } = await import("gifenc");
		// A copy, not a view: the quantizer reads the whole underlying buffer.
		const colors = quantize(opaque.slice(0, used), 8) as number[][];
		setPalette([...new Set(colors.map(([r, g, b]) => toHex({ r, g, b, a: 1 })))]);
	}, []);

	useEffect(() => {
		if (canvasRef.current) {
			drawSample(canvasRef.current);
			void readPixels();
		}
		setCanPickScreen("EyeDropper" in window);
		return () => {
			if (copyTimer.current) clearTimeout(copyTimer.current);
		};
	}, [readPixels]);

	const colorAt = useCallback((x: number, y: number) => (pixels.current ? sampleColor(pixels.current, x, y, size) : null), [size]);
	const current = colorAt(position.x, position.y);

	useEffect(() => {
		const loupe = loupeRef.current;
		const canvas = canvasRef.current;
		const context = loupe?.getContext("2d");
		if (!loupe || !canvas || !context) return;
		const reach = Math.floor(LOUPE_CELLS / 2);
		context.imageSmoothingEnabled = false;
		context.clearRect(0, 0, loupe.width, loupe.height);
		context.drawImage(canvas, position.x - reach, position.y - reach, LOUPE_CELLS, LOUPE_CELLS, 0, 0, loupe.width, loupe.height);
		const area = Math.min(size, LOUPE_CELLS) * LOUPE_ZOOM;
		const start = (loupe.width - area) / 2;
		context.lineWidth = 1;
		context.strokeStyle = "#000000";
		context.strokeRect(start - 0.5, start - 0.5, area + 1, area + 1);
		context.strokeStyle = "#ffffff";
		context.strokeRect(start - 1.5, start - 1.5, area + 3, area + 3);
		// Redraw when another picture arrives, too.
	}, [position, size, dimensions, palette]);

	const copy = useCallback(async (value: string, label: string) => {
		try {
			await navigator.clipboard.writeText(value);
			setMessage(`${label} ${value} copied.`);
			setCopied(label);
			if (copyTimer.current) clearTimeout(copyTimer.current);
			copyTimer.current = setTimeout(() => setCopied(""), 2000);
		} catch {
			setMessage(`${label} ${value}. The browser blocked copying, so select the code and copy it by hand.`);
		}
	}, []);

	const pick = useCallback(
		(color: Rgba) => {
			const hex = toHex(color);
			setPicked(color);
			setList((existing) => [hex, ...existing.filter((item) => item !== hex)].slice(0, 24));
			void copy(hex, "HEX");
		},
		[copy],
	);

	const loadFile = async (files: File[]) => {
		const file = files[0];
		if (!file) return;
		setError("");
		const url = URL.createObjectURL(file);
		try {
			const image = new Image();
			image.src = url;
			await image.decode();
			const width = image.naturalWidth || 600;
			const height = image.naturalHeight || 600;
			const scale = Math.min(1, Math.sqrt(MAX_PIXELS / (width * height)));
			const canvas = canvasRef.current;
			const context = canvas?.getContext("2d", { willReadFrequently: true });
			if (!canvas || !context) throw new Error("no canvas");
			canvas.width = Math.max(1, Math.round(width * scale));
			canvas.height = Math.max(1, Math.round(height * scale));
			context.drawImage(image, 0, 0, canvas.width, canvas.height);
			setName(file.name || "Pasted picture");
			setPosition({ x: Math.floor(canvas.width / 2), y: Math.floor(canvas.height / 2) });
			setMessage(scale < 1 ? `Scaled to ${canvas.width} × ${canvas.height} px, because the picture is very large.` : "");
			await readPixels();
		} catch {
			setError(`${file.name || "This file"} could not be opened as a picture. Use JPG, PNG, WebP, GIF, AVIF, BMP or SVG; convert HEIC photos to JPG first.`);
		} finally {
			URL.revokeObjectURL(url);
		}
	};

	const locate = (event: React.PointerEvent | React.MouseEvent) => {
		const canvas = event.currentTarget as HTMLCanvasElement;
		const area = canvas.getBoundingClientRect();
		return {
			x: Math.min(canvas.width - 1, Math.max(0, Math.floor(((event.clientX - area.left) / area.width) * canvas.width))),
			y: Math.min(canvas.height - 1, Math.max(0, Math.floor(((event.clientY - area.top) / area.height) * canvas.height))),
		};
	};

	const move = (dx: number, dy: number) =>
		setPosition(({ x, y }) => ({
			x: Math.min(dimensions.width - 1, Math.max(0, x + dx)),
			y: Math.min(dimensions.height - 1, Math.max(0, y + dy)),
		}));

	const pickScreen = async () => {
		const EyeDropper = (window as unknown as { EyeDropper?: EyeDropperConstructor }).EyeDropper;
		if (!EyeDropper) return;
		try {
			const { sRGBHex } = await new EyeDropper().open();
			pick(parseHex(sRGBHex));
		} catch {
			// The visitor pressed Escape.
		}
	};

	const nudges = [
		{ label: "Move left one pixel", icon: ArrowLeft, dx: -1, dy: 0 },
		{ label: "Move up one pixel", icon: ArrowUp, dx: 0, dy: -1 },
		{ label: "Move down one pixel", icon: ArrowDown, dx: 0, dy: 1 },
		{ label: "Move right one pixel", icon: ArrowRight, dx: 1, dy: 0 },
	];

	return (
		<ToolShell>
			<ToolDropzone
				title="Choose, drop or paste a picture"
				subtitle="JPG, PNG, WebP, GIF, AVIF, BMP or SVG"
				accept="image/*"
				onFiles={(files) => void loadFile(files)}
				className="p-5 md:p-6 space-y-2"
			/>
			{error && (
				<p role="alert" className="text-sm text-(--color-text-error)">
					{error}
				</p>
			)}
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Pipette aria-hidden="true" className="h-4 w-4" />} title={name} subtitle={`${dimensions.width} × ${dimensions.height} px. Click or tap a spot to pick its color.`} />
						<div className="flex flex-wrap items-center gap-4">
							<canvas ref={loupeRef} width={LOUPE_CELLS * LOUPE_ZOOM} height={LOUPE_CELLS * LOUPE_ZOOM} aria-hidden="true" className="sopkit-checker h-[110px] w-[110px] shrink-0 rounded-(--radius-container) border border-(--color-border-emphasized)" />
							<div className="min-w-0 flex-1 space-y-2 text-sm text-(--color-text-secondary)">
								<p className="flex items-center gap-2 font-mono text-(--color-text-primary)">
									<span aria-hidden="true" className="h-6 w-6 shrink-0 rounded-(--radius-element) border border-(--color-border-emphasized)" style={{ backgroundColor: current ? toHex(current) : undefined }} />
									{current ? toHex(current) : "…"}
								</p>
								<p>
									x {position.x}, y {position.y}
									{current?.a === 0 ? " (fully transparent)" : ""}
								</p>
								<div className="flex flex-wrap gap-1">
									{nudges.map(({ label, icon: Icon, dx, dy }) => (
										<Button key={label} type="button" variant="outline" size="icon" aria-label={label} onClick={() => move(dx, dy)}>
											<Icon aria-hidden="true" className="h-4 w-4" />
										</Button>
									))}
									<Button type="button" disabled={!current} onClick={() => current && pick(current)}>
										Pick
									</Button>
								</div>
							</div>
						</div>
						<div className="flex justify-center rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) p-2">
							<div className="relative max-w-full leading-none">
								<canvas
									ref={canvasRef}
									tabIndex={0}
									role="application"
									aria-label={`${name}. Arrow keys move the crosshair by 1 pixel, with Shift by 10. Enter picks the color.`}
									width={SAMPLE_WIDTH}
									height={SAMPLE_HEIGHT}
									onPointerMove={(event) => event.pointerType === "mouse" && setPosition(locate(event))}
									onClick={(event) => {
										const spot = locate(event);
										setPosition(spot);
										const color = colorAt(spot.x, spot.y);
										if (color) pick(color);
									}}
									onKeyDown={(event) => {
										const step = event.shiftKey ? 10 : 1;
										const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
										if (moves[event.key]) {
											event.preventDefault();
											move(...moves[event.key]);
										} else if (event.key === "Enter" || event.key === " ") {
											event.preventDefault();
											if (current) pick(current);
										}
									}}
									className="sopkit-checker block h-auto max-h-[60vh] w-auto max-w-full cursor-crosshair focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)"
								/>
								<span
									aria-hidden="true"
									className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-(--radius-full) border-2 border-white outline-1 outline-black"
									style={{ left: `${((position.x + 0.5) / dimensions.width) * 100}%`, top: `${((position.y + 0.5) / dimensions.height) * 100}%` }}
								/>
							</div>
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Picked color" />
						<div className="flex items-center gap-3">
							<span aria-hidden="true" className="h-14 w-14 shrink-0 rounded-(--radius-container) border border-(--color-border-emphasized)" style={{ backgroundColor: toHex(picked) }} />
							<span className="font-mono text-xl font-semibold text-(--color-text-primary)">{toHex(picked)}</span>
						</div>
						<dl className="space-y-1">
							{colorFormats(picked).map(({ label, value }) => (
								<div key={label} className="flex items-center gap-2">
									<dt className="w-12 shrink-0 text-sm text-(--color-text-secondary)">{label}</dt>
									<dd className="min-w-0 flex-1 font-mono text-sm break-words text-(--color-text-primary) select-all">{value}</dd>
									<Button type="button" variant="ghost" size="icon" aria-label={`Copy ${label}`} onClick={() => void copy(value, label)}>
										{copied === label ? <Check aria-hidden="true" className="h-4 w-4" /> : <Copy aria-hidden="true" className="h-4 w-4" />}
									</Button>
								</div>
							))}
						</dl>
						<p role="status" className="min-h-5 text-sm text-(--color-text-secondary)">
							{message}
						</p>
						<ToolField label="Sample area" htmlFor="sample-area">
							<select
								id="sample-area"
								value={size}
								onChange={(event) => setSize(Number(event.target.value))}
								className="h-11 w-full rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) px-3 text-base text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-(--color-accent) sm:text-sm"
							>
								{SIZES.map(({ value, label }) => (
									<option key={value} value={value}>
										{label}
									</option>
								))}
							</select>
						</ToolField>
						{canPickScreen && (
							<Button type="button" variant="outline" onClick={() => void pickScreen()}>
								<Monitor aria-hidden="true" className="h-4 w-4" />
								Pick from the screen
							</Button>
						)}
					</ToolPanel>
					{palette.length > 0 && (
						<ToolPanel>
							<ToolSectionTitle title="Main colors in the picture" />
							<Swatches colors={palette} onSelect={(hex) => pick(parseHex(hex))} />
						</ToolPanel>
					)}
					{list.length > 0 && (
						<ToolPanel>
							<ToolSectionTitle title="Colors you picked" />
							<Swatches colors={list} onSelect={(hex) => pick(parseHex(hex))} />
							<div className="flex flex-wrap gap-2">
								<Button type="button" variant="outline" size="sm" onClick={() => void copy(list.join("\n"), "List")}>
									<Copy aria-hidden="true" className="h-3.5 w-3.5" />
									Copy all
								</Button>
								<Button type="button" variant="ghost" size="sm" onClick={() => setList([])}>
									<Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
									Clear
								</Button>
							</div>
						</ToolPanel>
					)}
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}

function Swatches({ colors, onSelect }: { colors: string[]; onSelect: (hex: string) => void }) {
	return (
		<ul className="grid grid-cols-2 gap-2">
			{colors.map((hex) => (
				<li key={hex}>
					<button
						type="button"
						aria-label={`Use and copy ${hex}`}
						onClick={() => onSelect(hex)}
						className="flex min-h-11 w-full items-center gap-2 rounded-(--radius-element) border border-(--color-border) px-2 font-mono text-sm text-(--color-text-primary) hover:bg-(--color-background-muted) focus-visible:outline-2 focus-visible:outline-(--color-accent)"
					>
						<span aria-hidden="true" className="h-6 w-6 shrink-0 rounded-(--radius-element) border border-(--color-border-emphasized)" style={{ backgroundColor: hex }} />
						{hex}
					</button>
				</li>
			))}
		</ul>
	);
}
