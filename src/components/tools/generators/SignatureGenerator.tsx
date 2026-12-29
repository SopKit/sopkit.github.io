"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Copy, Download, PenLine, Redo2, Trash2, Type, Undo2 } from "lucide-react";
import {
	ToolShell,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
	ToolField,
	ToolModeTabs,
	DS,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { formatBytes, parseSettings } from "@/lib/signature/export";
import { buildStyles, cleanName, detectFonts, needsOtherScript, type HandwritingFont, type TypedStyle } from "@/lib/signature/fonts";
import { BOLD_STEP, createFile, drawnSource, typedSource, whitePng, type Format, type SignatureFile } from "@/lib/signature/render";
import {
	EMPTY_HISTORY,
	normalizePressure,
	pushHistory,
	redo,
	strokeToPath,
	undo,
	type InkPoint,
	type InkStroke,
	type PenOptions,
	type Underline,
} from "@/lib/signature/strokes";

type Mode = "draw" | "type";

/** The pad is always this many units wide, so ink looks the same on any screen. */
const PAD_UNITS = 1000;
/** Finger contact this soon after stylus input is taken to be a resting palm. */
const PALM_MS = 1000;

const INKS = [
	{ name: "Black", value: "#111111" },
	{ name: "Blue", value: "#1d3fb8" },
	{ name: "Blue-black", value: "#16264f" },
] as const;

const FORMAT_TABS: { value: Format; label: string }[] = [
	{ value: "png", label: "PNG" },
	{ value: "jpg", label: "JPG" },
	{ value: "svg", label: "SVG" },
];

const FORMAT_ABOUT: Record<Format, string> = {
	png: "Transparent background, for documents and PDFs.",
	jpg: "White background, for upload forms.",
	svg: "Outlines that stay sharp at any size, transparent background.",
};

interface Output {
	file: SignatureFile;
	url: string;
	format: Format;
}

interface View {
	scale: number;
	dx: number;
	dy: number;
}

/** Generic names must stay unquoted to work as generics. */
const cssFamily = (f: string) => (f === "cursive" || f === "casual" ? f : `"${f}", cursive`);

export default function SignatureGenerator() {
	const [mode, setMode] = useState<Mode>("draw");
	const [history, setHistory] = useState(EMPTY_HISTORY);
	const [ink, setInk] = useState<string>(INKS[0].value);
	const [thickness, setThickness] = useState(7);
	const [variable, setVariable] = useState(true);

	const [name, setName] = useState("");
	const [fonts, setFonts] = useState<HandwritingFont[] | null>(null);
	/** The chosen card, with any changes made on the sliders. */
	const [style, setStyle] = useState<TypedStyle | null>(null);
	const [underline, setUnderline] = useState<Underline>("none");

	const [format, setFormat] = useState<Format>("png");
	const [width, setWidth] = useState("600");
	const [height, setHeight] = useState("");
	const [margin, setMargin] = useState("12");
	const [maxKb, setMaxKb] = useState("");
	const [minKb, setMinKb] = useState("");

	const [output, setOutput] = useState<Output | null>(null);
	const [failure, setFailure] = useState<string | null>(null);
	const [notice, setNotice] = useState("");

	const canvasRef = useRef<HTMLCanvasElement>(null);
	const padHeightRef = useRef(400);
	const viewRef = useRef<View>({ scale: 1, dx: 0, dy: 0 });
	const liveRef = useRef<{ id: number; points: InkStroke } | null>(null);
	const lastPenRef = useRef(Number.NEGATIVE_INFINITY);
	const frameRef = useRef(0);

	const strokes = history.present;
	const untouched = history.past.length === 0 && strokes.length === 0;
	const pen = useMemo<PenOptions>(() => ({ width: thickness, variable }), [thickness, variable]);

	/* ---------------------------------------------------------------- */
	/* Pad                                                               */
	/* ---------------------------------------------------------------- */

	const paint = useCallback(() => {
		const canvas = canvasRef.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx) return;
		const dpr = canvas.width / Math.max(1, canvas.clientWidth);
		const { scale, dx, dy } = viewRef.current;
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		ctx.fillStyle = ink;
		const place = { scale: scale * dpr, dx: dx * dpr, dy: dy * dpr };
		for (const stroke of strokes) ctx.fill(new Path2D(strokeToPath(stroke, pen, place)));
		if (liveRef.current) ctx.fill(new Path2D(strokeToPath(normalizePressure(liveRef.current.points), pen, place)));
	}, [ink, pen, strokes]);

	const paintRef = useRef(paint);
	useEffect(() => {
		paintRef.current = paint;
		paint();
	}, [paint]);

	const schedulePaint = useCallback(() => {
		if (frameRef.current) return;
		frameRef.current = requestAnimationFrame(() => {
			frameRef.current = 0;
			paintRef.current();
		});
	}, []);

	useEffect(
		() => () => {
			cancelAnimationFrame(frameRef.current);
			frameRef.current = 0;
		},
		[],
	);

	// Match the backing store to the element, and keep existing ink whole when
	// the pad changes shape (for example when a phone is turned).
	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas || mode !== "draw") return;
		const fit = () => {
			const w = canvas.clientWidth;
			const h = canvas.clientHeight;
			if (!w || !h) return;
			const dpr = Math.min(3, window.devicePixelRatio || 1);
			canvas.width = Math.round(w * dpr);
			canvas.height = Math.round(h * dpr);
			if (untouched) padHeightRef.current = (PAD_UNITS * h) / w;
			const scale = Math.min(w / PAD_UNITS, h / padHeightRef.current);
			viewRef.current = { scale, dx: (w - PAD_UNITS * scale) / 2, dy: (h - padHeightRef.current * scale) / 2 };
			paintRef.current();
		};
		fit();
		if (typeof ResizeObserver === "undefined") return;
		const observer = new ResizeObserver(fit);
		observer.observe(canvas);
		return () => observer.disconnect();
	}, [mode, untouched]);

	const toPoint = (event: PointerEvent): InkPoint => {
		const canvas = canvasRef.current as HTMLCanvasElement;
		const box = canvas.getBoundingClientRect();
		const { scale, dx, dy } = viewRef.current;
		const clamp = (v: number, max: number) => Math.min(max, Math.max(0, v));
		return {
			x: clamp((event.clientX - box.left - canvas.clientLeft - dx) / scale, PAD_UNITS),
			y: clamp((event.clientY - box.top - canvas.clientTop - dy) / scale, padHeightRef.current),
			t: event.timeStamp,
			pressure: event.pointerType === "pen" ? event.pressure : null,
		};
	};

	const onPointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
		if (liveRef.current || event.button !== 0) return;
		if (event.pointerType === "pen") lastPenRef.current = event.timeStamp;
		if (event.pointerType === "touch" && event.timeStamp - lastPenRef.current < PALM_MS) return;
		event.preventDefault();
		canvasRef.current?.focus({ preventScroll: true });
		try {
			event.currentTarget.setPointerCapture(event.pointerId);
		} catch {
			// The pointer already ended; the stroke is a dot.
		}
		liveRef.current = { id: event.pointerId, points: [toPoint(event.nativeEvent)] };
		schedulePaint();
	};

	const onPointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
		const live = liveRef.current;
		if (!live || live.id !== event.pointerId) return;
		if (event.pointerType === "pen") lastPenRef.current = event.timeStamp;
		const native = event.nativeEvent;
		const batch = typeof native.getCoalescedEvents === "function" ? native.getCoalescedEvents() : [];
		for (const e of batch.length > 0 ? batch : [native]) live.points.push(toPoint(e));
		schedulePaint();
	};

	const onPointerEnd = (event: React.PointerEvent<HTMLCanvasElement>) => {
		const live = liveRef.current;
		if (!live || live.id !== event.pointerId) return;
		liveRef.current = null;
		if (event.type === "pointercancel") {
			schedulePaint();
			return;
		}
		const stroke = normalizePressure(live.points);
		setHistory((h) => pushHistory(h, [...h.present, stroke]));
		setNotice("");
	};

	useEffect(() => {
		if (mode !== "draw") return;
		const onKey = (event: KeyboardEvent) => {
			if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
			const target = event.target as HTMLElement | null;
			if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
			const key = event.key.toLowerCase();
			const back = key === "z" && !event.shiftKey;
			const forward = (key === "z" && event.shiftKey) || key === "y";
			if (!back && !forward) return;
			event.preventDefault();
			setHistory((h) => (back ? undo(h) : redo(h)));
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [mode]);

	/* ---------------------------------------------------------------- */
	/* Type mode                                                         */
	/* ---------------------------------------------------------------- */

	const styles = useMemo(() => buildStyles(fonts ?? []), [fonts]);

	const chooseMode = (next: Mode) => {
		setMode(next);
		setNotice("");
		if (next !== "type") return;
		if (format === "svg") setFormat("png");
		if (fonts !== null) return;
		const ctx = document.createElement("canvas").getContext("2d");
		const found = ctx
			? detectFonts((list, sample) => {
					ctx.font = `72px ${list}`;
					return Math.round(ctx.measureText(sample).width * 100) / 100;
				})
			: [];
		setFonts(found);
		setStyle(buildStyles(found)[0] ?? null);
	};

	/* ---------------------------------------------------------------- */
	/* Output                                                            */
	/* ---------------------------------------------------------------- */

	const parsed = useMemo(() => parseSettings({ width, height, margin, maxKb, minKb: format === "jpg" ? minKb : "" }), [width, height, margin, maxKb, minKb, format]);
	const settings = "settings" in parsed ? parsed.settings : null;
	const settingsError = "error" in parsed ? parsed.error : null;

	const makeSource = useCallback(
		() =>
			mode === "draw"
				? drawnSource(strokes, pen, ink)
				: style
					? typedSource({ name, family: cssFamily(style.family), slant: style.slant, stretch: style.stretch, boldness: style.boldness, underline, color: ink })
					: null,
		[mode, strokes, pen, ink, style, name, underline],
	);

	useEffect(() => {
		let stale = false;
		const timer = window.setTimeout(async () => {
			setNotice("");
			try {
				const source = settings ? makeSource() : null;
				if (!source || !settings) {
					setOutput(null);
					setFailure(null);
					return;
				}
				const file = await createFile(source, format, settings);
				if (stale) return;
				setOutput({ file, url: URL.createObjectURL(file.blob), format });
				setFailure(null);
			} catch (error) {
				if (stale) return;
				setOutput(null);
				setFailure(error instanceof Error ? error.message : "The file could not be created. Try a smaller size.");
			}
		}, 200);
		return () => {
			stale = true;
			window.clearTimeout(timer);
		};
	}, [makeSource, settings, format]);

	const outputUrl = output?.url;
	useEffect(() => {
		if (!outputUrl) return;
		return () => URL.revokeObjectURL(outputUrl);
	}, [outputUrl]);

	const download = () => {
		if (!output) return;
		const link = document.createElement("a");
		link.href = output.url;
		link.download = `signature-${output.file.width}x${output.file.height}.${output.format}`;
		document.body.appendChild(link);
		link.click();
		link.remove();
		setNotice(`Saved as ${link.download}.`);
	};

	const copy = async () => {
		if (!output || !settings) return;
		try {
			if (output.format === "svg") {
				await navigator.clipboard.writeText(await output.file.blob.text());
				setNotice("SVG code copied.");
				return;
			}
			if (typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) throw new Error("unsupported");
			const source = makeSource();
			const image = output.format === "png" ? output.file.blob : source ? whitePng(source, settings) : output.file.blob;
			await navigator.clipboard.write([new ClipboardItem({ "image/png": image })]);
			setNotice(output.format === "png" ? "Transparent image copied." : "Image copied with a white background. Browsers copy pictures as PNG, so download the file when a form needs JPG.");
		} catch {
			setNotice("The browser did not allow copying. Use Download instead, or allow clipboard access for this site.");
		}
	};

	const tooBig = output && !output.file.fits;
	const formatTabs = mode === "type" ? FORMAT_TABS.filter((t) => t.value !== "svg") : FORMAT_TABS;
	const customInk = !INKS.some((i) => i.value === ink);
	const shownName = name.trim() || "Your name";

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="How to make the signature"
				value={mode}
				onValueChange={(v) => chooseMode(v as Mode)}
				tabs={[
					{ value: "draw", label: "Draw" },
					{ value: "type", label: "Type a name" },
				]}
			/>

			<ToolPanel>
				{mode === "draw" ? (
					<>
						<div className="flex flex-wrap items-center justify-between gap-3">
							<ToolSectionTitle icon={<PenLine className="h-4 w-4" aria-hidden="true" />} title="Signature pad" />
							<div className="flex flex-wrap gap-2">
								<Button type="button" variant="outline" size="sm" onClick={() => setHistory(undo)} disabled={history.past.length === 0}>
									<Undo2 className="h-4 w-4" aria-hidden="true" />
									Undo
								</Button>
								<Button type="button" variant="outline" size="sm" onClick={() => setHistory(redo)} disabled={history.future.length === 0}>
									<Redo2 className="h-4 w-4" aria-hidden="true" />
									Redo
								</Button>
								<Button type="button" variant="outline" size="sm" onClick={() => setHistory((h) => pushHistory(h, []))} disabled={strokes.length === 0}>
									<Trash2 className="h-4 w-4" aria-hidden="true" />
									Clear
								</Button>
							</div>
						</div>
						<div className={cn("relative bg-white", DS.radius.lg)}>
							<div aria-hidden="true" className="pointer-events-none absolute inset-x-[8%] bottom-[24%] border-b-2 border-dashed border-neutral-300" />
							{untouched && (
								<p aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-[28%] text-center text-lg text-neutral-500">
									Sign here with a mouse, pen or finger
								</p>
							)}
							<canvas
								ref={canvasRef}
								tabIndex={0}
								role="img"
								aria-label={`Signature pad, ${strokes.length} ${strokes.length === 1 ? "stroke" : "strokes"} drawn. Drawing needs a mouse, pen or finger. With a keyboard, use Type a name instead.`}
								onPointerDown={onPointerDown}
								onPointerMove={onPointerMove}
								onPointerUp={onPointerEnd}
								onPointerCancel={onPointerEnd}
								onContextMenu={(e) => e.preventDefault()}
								className={cn(
									"relative block aspect-[3/2] w-full cursor-crosshair touch-none select-none border border-(--color-border-emphasized) sm:aspect-[5/2]",
									"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)",
									DS.radius.lg,
								)}
								style={{ WebkitTouchCallout: "none", WebkitUserSelect: "none" }}
							/>
						</div>
					</>
				) : (
					<>
						<ToolSectionTitle icon={<Type className="h-4 w-4" aria-hidden="true" />} title="Typed signature" />
						<ToolField label="Your name" value={name} maxLength={60} autoComplete="name" placeholder="Your name" onChange={(e) => setName(cleanName(e.target.value))} />
						{fonts && fonts.length > 0 ? (
							<>
								<div role="group" aria-label="Handwriting style" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
									{styles.map((card) => (
										<button
											key={card.id}
											type="button"
											aria-pressed={style?.id === card.id}
											aria-label={`${card.label} style`}
											onClick={() => setStyle(card)}
											className={cn(
												"min-h-24 overflow-hidden border-2 bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)",
												DS.radius.lg,
												style?.id === card.id ? "border-(--color-accent)" : "border-(--color-border)",
											)}
										>
											<span className="flex h-12 items-center justify-center overflow-hidden whitespace-nowrap">
												<span
													className={shownName.length > 18 ? "text-lg" : shownName.length > 12 ? "text-2xl" : "text-3xl"}
													style={{
														fontFamily: cssFamily(card.family),
														color: ink,
														transform: `skewX(${-card.slant}deg) scaleX(${card.stretch / 100})`,
														WebkitTextStroke: card.boldness ? `${card.boldness * BOLD_STEP}em ${ink}` : undefined,
													}}
												>
													{shownName}
												</span>
											</span>
											<span className="block text-center text-xs text-neutral-600">
												{card.label}
												{style?.id === card.id ? " (selected)" : ""}
											</span>
										</button>
									))}
								</div>
								<p className="text-xs text-(--color-text-secondary)">
									Based on the {fonts.length === 1 ? "one handwriting font" : `${fonts.length} handwriting fonts`} installed on this device. Another phone or computer may show different styles.
								</p>
								{needsOtherScript(name) && (
									<p role="alert" className="text-sm text-(--color-text-error)">
										These fonts cover Latin letters only, so this name may appear in an ordinary typeface. Draw it for a handwritten look.
									</p>
								)}
								<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
									{style &&
										(
											[
												{ key: "slant", label: "Slant", min: -10, max: 30, step: 1, unit: "°" },
												{ key: "stretch", label: "Letter width", min: 60, max: 150, step: 1, unit: "%" },
												{ key: "boldness", label: "Boldness", min: 0, max: 10, step: 1, unit: "" },
											] as const
										).map((control) => (
											<div key={control.key} className="space-y-2">
												<div className="flex items-center justify-between text-sm">
													<span className="font-medium">{control.label}</span>
													<span className="text-(--color-text-secondary)">
														{style[control.key]}
														{control.unit}
													</span>
												</div>
												<Slider
													aria-label={control.label}
													min={control.min}
													max={control.max}
													step={control.step}
													value={[style[control.key]]}
													onValueChange={([v]) => setStyle({ ...style, [control.key]: v })}
												/>
											</div>
										))}
									<ToolField label="Underline" fieldId="signature-underline">
										<Select value={underline} onValueChange={(v) => setUnderline(v as Underline)}>
											<SelectTrigger id="signature-underline" className="w-full">
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="none">No underline</SelectItem>
												<SelectItem value="line">Straight line</SelectItem>
												<SelectItem value="swoosh">Swoosh</SelectItem>
											</SelectContent>
										</Select>
									</ToolField>
								</div>
							</>
						) : (
							fonts && (
								<p role="alert" className="text-sm text-(--color-text-error)">
									No handwriting font was found on this device, so a typed signature would look like ordinary text. Choose Draw instead, or open this page on a phone.
								</p>
							)
						)}
					</>
				)}

				<div className={cn(DS.panel.divider, "grid grid-cols-1 gap-5 sm:grid-cols-2")}>
					<div className="space-y-2">
						<span className="block text-sm font-medium">Ink colour</span>
						<div className="flex flex-wrap items-center gap-2" role="group" aria-label="Ink colour">
							{INKS.map((option) => (
								<Button key={option.value} type="button" size="sm" variant={ink === option.value ? "default" : "outline"} aria-pressed={ink === option.value} onClick={() => setInk(option.value)}>
									<span aria-hidden="true" className="h-3.5 w-3.5 rounded-full border border-white" style={{ backgroundColor: option.value }} />
									{option.name}
								</Button>
							))}
							<label className="inline-flex items-center gap-2 text-sm">
								<input
									type="color"
									value={ink}
									onChange={(e) => setInk(e.target.value)}
									className="h-8 w-10 cursor-pointer rounded-(--radius-element) border border-(--color-border-emphasized) bg-transparent p-0.5"
								/>
								{customInk ? `Custom ${ink}` : "Custom"}
							</label>
						</div>
					</div>
					{mode === "draw" && (
						<div className="space-y-3">
							<div className="space-y-2">
								<div className="flex items-center justify-between text-sm">
									<span className="font-medium">Thickness</span>
									<span className="text-(--color-text-secondary)">{thickness}</span>
								</div>
								<Slider aria-label="Thickness" min={2} max={20} step={1} value={[thickness]} onValueChange={([v]) => setThickness(v)} />
							</div>
							<div className="flex items-center justify-between gap-3">
								<Label htmlFor="signature-variable">Vary width with speed or pen pressure</Label>
								<Switch id="signature-variable" checked={variable} onCheckedChange={setVariable} />
							</div>
						</div>
					)}
				</div>
			</ToolPanel>

			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Size and limits" subtitle="The empty space around the ink is cropped first; these fields describe the finished file." />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ToolField label="Width (px)" type="number" min="20" max="4000" inputMode="numeric" value={width} onChange={(e) => setWidth(e.target.value)} />
							<ToolField label="Height (px)" type="number" min="20" max="4000" inputMode="numeric" placeholder="Automatic" value={height} onChange={(e) => setHeight(e.target.value)} hint="Leave empty to follow the signature. With a height set, the ink is centred and never stretched." />
							<ToolField label="Margin around the ink (px)" type="number" min="0" inputMode="numeric" value={margin} onChange={(e) => setMargin(e.target.value)} />
							<ToolField label="Maximum file size (KB)" type="number" min="1" inputMode="decimal" placeholder="No limit" value={maxKb} onChange={(e) => setMaxKb(e.target.value)} hint={format === "svg" ? "Not applied to SVG." : "Counted as 1,000 bytes per KB."} />
							{format === "jpg" && (
								<ToolField label="Minimum file size (KB)" type="number" min="0" inputMode="decimal" placeholder="None" value={minKb} onChange={(e) => setMinKb(e.target.value)} hint="Only for forms that reject very small files." />
							)}
						</div>
						{settingsError && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{settingsError}
							</p>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Finished file" subtitle={FORMAT_ABOUT[format]} />
						<ToolModeTabs ariaLabel="File format" value={format} onValueChange={(v) => setFormat(v as Format)} tabs={formatTabs} />
						<div
							className={cn("flex min-h-40 items-center justify-center overflow-hidden border border-(--color-border) p-3", DS.radius.lg, format === "jpg" ? "bg-neutral-200" : "sopkit-checker")}
							style={{ colorScheme: "light" }}
						>
							{output ? (
								// eslint-disable-next-line @next/next/no-img-element -- object URL of a file made on this page
								<img src={output.url} alt="Preview of the finished signature file" className="max-h-56 max-w-full" />
							) : (
								<p className="text-center text-sm text-neutral-700">
									{mode === "draw" ? "Sign in the pad above to see the cropped file." : "Type your name above to see the cropped file."}
								</p>
							)}
						</div>
						<div role="status" aria-live="polite" className="min-h-10 space-y-1 text-sm">
							{output && (
								<p>
									<strong>
										{output.file.width} × {output.file.height} px
									</strong>
									, {formatBytes(output.file.blob.size)}
								</p>
							)}
							{output?.file.note && <p className="text-xs text-(--color-text-secondary)">{output.file.note}</p>}
							{notice && <p className="text-xs">{notice}</p>}
						</div>
						{(tooBig || failure) && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{failure ?? `This is the smallest ${output?.format.toUpperCase()} possible at ${output?.file.width} × ${output?.file.height} px, and it is still over ${maxKb} KB. ${output?.format === "png" ? "Lower the width or use JPG." : "Lower the width."}`}
							</p>
						)}
						<div className="flex flex-wrap gap-2">
							<Button type="button" className="flex-1" onClick={download} disabled={!output}>
								<Download className="h-4 w-4" aria-hidden="true" />
								Download {format.toUpperCase()}
							</Button>
							<Button type="button" variant="outline" onClick={copy} disabled={!output}>
								<Copy className="h-4 w-4" aria-hidden="true" />
								{format === "svg" ? "Copy code" : "Copy image"}
							</Button>
						</div>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
