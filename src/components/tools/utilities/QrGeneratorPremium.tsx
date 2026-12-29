"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, ImagePlus, X } from "lucide-react";
import { ToolDropzone, ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SITE_URL } from "@/constants/config";
import { loadQrCodeLibrary } from "@/lib/load-qrcode";
import { drawnText, hexRgb, QR_LEVELS, qrWarnings, type QrLevel } from "@/lib/utilities/qr-make";

const SELECT_CLASS =
	"flex h-11 w-full rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) px-3 py-2 text-base sm:text-sm text-(--color-text-primary) outline-none focus-visible:ring-2 focus-visible:ring-(--color-accent)";

/** Logo side as a share of the pattern. The code is read back afterwards, so a logo that hides too much is reported. */
const LOGO_SHARE = 0.2;

interface Result {
	url: string;
	size: number;
	modules: number;
	isRead: boolean;
	warnings: string[];
}

interface Look {
	text: string;
	dark: string;
	light: string;
	margin: number;
	size: number;
	level: QrLevel;
	logo: string;
}

/** Centre square for the logo, in modules from the edge of the picture. */
function logoBox(modules: number, margin: number) {
	// Same parity as the code, so the box ends on a square and not in the middle of one.
	const wanted = Math.round(modules * LOGO_SHARE);
	const side = wanted % 2 === modules % 2 ? wanted : wanted + 1;
	return { side, start: margin + (modules - side) / 2 };
}

async function loadImage(src: string) {
	const image = new Image();
	image.src = src;
	await image.decode();
	return image;
}

/** Where a logo of any shape fits inside its box. */
function fitted(image: HTMLImageElement, box: number) {
	const [w, h] = [image.naturalWidth || 1, image.naturalHeight || 1];
	const scale = box / Math.max(w, h);
	return { width: w * scale, height: h * scale, dx: (box - w * scale) / 2, dy: (box - h * scale) / 2 };
}

async function drawCode(look: Look): Promise<{ canvas: HTMLCanvasElement; modules: number }> {
	const QRCode = await loadQrCodeLibrary();
	const modules = QRCode.create(look.text, { errorCorrectionLevel: look.level }).modules.size;
	const canvas = document.createElement("canvas");
	await QRCode.toCanvas(canvas, look.text, {
		errorCorrectionLevel: look.level,
		width: look.size,
		margin: look.margin,
		color: { dark: look.dark, light: look.light },
	});
	if (look.logo) {
		const ctx = canvas.getContext("2d");
		if (!ctx) throw new Error("no canvas");
		const unit = canvas.width / (modules + 2 * look.margin);
		const { side, start } = logoBox(modules, look.margin);
		ctx.fillStyle = look.light;
		ctx.fillRect(start * unit, start * unit, side * unit, side * unit);
		const image = await loadImage(look.logo);
		const inner = (side - 1) * unit;
		const fit = fitted(image, inner);
		ctx.drawImage(image, (start + 0.5) * unit + fit.dx, (start + 0.5) * unit + fit.dy, fit.width, fit.height);
	}
	return { canvas, modules };
}

async function drawSvg(look: Look): Promise<string> {
	const QRCode = await loadQrCodeLibrary();
	const svg = await QRCode.toString(look.text, {
		type: "svg",
		errorCorrectionLevel: look.level,
		width: look.size,
		margin: look.margin,
		color: { dark: look.dark, light: look.light },
	});
	if (!look.logo) return svg;
	const modules = QRCode.create(look.text, { errorCorrectionLevel: look.level }).modules.size;
	const { side, start } = logoBox(modules, look.margin);
	const fit = fitted(await loadImage(look.logo), side - 1);
	const patch = `<rect x="${start}" y="${start}" width="${side}" height="${side}" fill="${look.light}"/><image x="${start + 0.5 + fit.dx}" y="${start + 0.5 + fit.dy}" width="${fit.width}" height="${fit.height}" href="${look.logo}"/>`;
	return svg.replace("</svg>", `${patch}</svg>`);
}

/** Any picture as a small PNG data address, so both files can carry the logo inside. */
async function readLogo(file: File): Promise<string> {
	const url = URL.createObjectURL(file);
	try {
		const image = await loadImage(url);
		const scale = Math.min(1, 512 / Math.max(image.naturalWidth || 256, image.naturalHeight || 256));
		const canvas = document.createElement("canvas");
		canvas.width = Math.max(1, Math.round((image.naturalWidth || 256) * scale));
		canvas.height = Math.max(1, Math.round((image.naturalHeight || 256) * scale));
		canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
		return canvas.toDataURL("image/png");
	} finally {
		URL.revokeObjectURL(url);
	}
}

function save(href: string, name: string) {
	const link = document.createElement("a");
	link.href = href;
	link.download = name;
	document.body.appendChild(link);
	link.click();
	link.remove();
}

function ColourField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
	const id = useId();
	const rgb = hexRgb(value);
	const picked = rgb ? `#${rgb.map((c) => c.toString(16).padStart(2, "0")).join("")}` : "#000000";
	return (
		<ToolField label={label} fieldId={id} error={rgb ? undefined : "Write a hex colour such as #1a2b3c."}>
			<div className="flex gap-2">
				<input type="color" aria-label={`${label} picker`} value={picked} onChange={(event) => onChange(event.target.value)} className="h-11 w-12 shrink-0 cursor-pointer rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) p-1" />
				<Input id={id} aria-label={label} value={value} spellCheck={false} onChange={(event) => onChange(event.target.value)} className="min-w-0 flex-1" />
			</div>
		</ToolField>
	);
}

export default function QrGeneratorPremium({ initialText = SITE_URL }: { initialText?: string }) {
	const [text, setText] = useState(initialText);
	const [dark, setDark] = useState("#000000");
	const [light, setLight] = useState("#ffffff");
	const [marginText, setMarginText] = useState("4");
	const [sizeText, setSizeText] = useState("512");
	const [level, setLevel] = useState<QrLevel>("M");
	const [logo, setLogo] = useState("");
	const [logoError, setLogoError] = useState("");
	const [result, setResult] = useState<Result | null>(null);
	const [error, setError] = useState("");
	const latest = useRef(0);

	const size = Number(sizeText);
	const margin = Number(marginText);
	const sizeBad = !Number.isInteger(size) || size < 128 || size > 2048;
	const marginBad = marginText.trim() === "" || !Number.isInteger(margin) || margin < 0 || margin > 20;
	const coloursBad = !hexRgb(dark) || !hexRgb(light);
	const isReady = text.trim() !== "" && !sizeBad && !marginBad && !coloursBad;
	// A logo hides squares, so it always gets the strongest correction.
	const usedLevel: QrLevel = logo ? "H" : level;

	useEffect(() => {
		const run = ++latest.current;
		if (!isReady) {
			setResult(null);
			setError("");
			return;
		}
		const timer = setTimeout(async () => {
			const look: Look = { text, dark, light, margin, size, level: usedLevel, logo };
			try {
				const { canvas, modules } = await drawCode(look);
				// The decoder is slow on large pictures and gains nothing from them.
				const check = size > 1000 ? (await drawCode({ ...look, size: 1000 })).canvas : canvas;
				const pixels = check.getContext("2d")!.getImageData(0, 0, check.width, check.height);
				const isRead = (await drawnText(pixels)) === text;
				if (run !== latest.current) return;
				setResult({ url: canvas.toDataURL("image/png"), size: canvas.width, modules, isRead, warnings: qrWarnings({ dark, light, margin, size: canvas.width, modules }) });
				setError("");
			} catch (caught) {
				if (run !== latest.current) return;
				setResult(null);
				const isLong = caught instanceof Error && /too big|amount of data/i.test(caught.message);
				setError(isLong ? "That is too much text for one QR code. Shorten it, or choose a lower error correction level." : "The code could not be drawn. Reload the page and try again.");
			}
		}, 200);
		return () => clearTimeout(timer);
	}, [text, dark, light, margin, size, usedLevel, logo, isReady]);

	const saveSvg = async () => {
		const svg = await drawSvg({ text, dark, light, margin, size, level: usedLevel, logo });
		const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
		save(url, "qr-code.svg");
		setTimeout(() => URL.revokeObjectURL(url), 10_000);
	};

	const levelId = useId();
	const length = Array.from(text).length;

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="What the code says" />
						<ToolField label="Link or text" hint={`${length} ${length === 1 ? "character" : "characters"}. Start a link with https:// so phones open it.`}>
							<Textarea value={text} onChange={(event) => setText(event.target.value)} className="min-h-24 break-all" spellCheck={false} />
						</ToolField>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Look" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ColourField label="Pattern colour" value={dark} onChange={setDark} />
							<ColourField label="Background colour" value={light} onChange={setLight} />
							<ToolField label="Size in pixels" type="number" min={128} max={2048} step={64} value={sizeText} onChange={(event) => setSizeText(event.target.value)} error={sizeBad ? "Enter a whole number from 128 to 2048." : undefined} />
							<ToolField label="Blank border in squares" type="number" min={0} max={20} value={marginText} onChange={(event) => setMarginText(event.target.value)} error={marginBad ? "Enter a whole number from 0 to 20." : undefined} />
						</div>
						<ToolField label="Error correction" fieldId={levelId} hint={logo ? "Set to H because the logo covers part of the pattern." : "Higher levels survive more dirt and scratches but need more squares."}>
							<select id={levelId} value={usedLevel} disabled={Boolean(logo)} onChange={(event) => setLevel(event.target.value as QrLevel)} className={SELECT_CLASS}>
								{QR_LEVELS.map((option) => (
									<option key={option.value} value={option.value}>
										{option.label}
									</option>
								))}
							</select>
						</ToolField>
						{logo ? (
							<div className="flex flex-wrap items-center gap-3">
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img src={logo} alt="Your logo" className="h-12 max-w-32 rounded-xl border border-(--color-border) bg-white object-contain p-1" />
								<Button type="button" variant="outline" size="sm" onClick={() => setLogo("")}>
									<X className="h-4 w-4" aria-hidden="true" />
									Remove logo
								</Button>
							</div>
						) : (
							<ToolDropzone
								title="Add a logo in the middle (optional)"
								subtitle="PNG, JPG, WebP or SVG"
								accept="image/*"
								enablePaste={false}
								icon={<ImagePlus aria-hidden="true" className="h-5 w-5" />}
								className="space-y-2 p-4 md:p-4"
								onFiles={([file]) => {
									if (!file) return;
									setLogoError("");
									readLogo(file).then(setLogo, () => setLogoError("This file could not be read as a picture. Try a PNG or JPG."));
								}}
							/>
						)}
						{logoError && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{logoError}
							</p>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Your QR code" />
						<div className="flex aspect-square w-full items-center justify-center rounded-xl border border-(--color-border) bg-(--color-background-muted) p-4">
							{result ? (
								// eslint-disable-next-line @next/next/no-img-element
								<img src={result.url} alt={`QR code for ${text.slice(0, 80)}`} className="max-h-full max-w-full" />
							) : (
								<p className="text-center text-sm text-(--color-text-secondary)">{text.trim() ? (isReady && !error ? "Drawing..." : "Nothing to show yet.") : "Type a link or some text to get a code."}</p>
							)}
						</div>
						{error && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{error}
							</p>
						)}
						<div role="status" className="space-y-2 text-sm text-(--color-text-primary) empty:hidden">
							{result && (
								<p className="flex items-start gap-2">
									{result.isRead ? <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-(--color-text-success)" /> : <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-(--color-text-error)" />}
									<span>
										{result.isRead
											? `Read back correctly by a second decoder. ${result.modules} x ${result.modules} squares.`
											: "A decoder could not read this code. Do not use it: change the colours, the size or the logo first."}
									</span>
								</p>
							)}
							{result && result.warnings.length > 0 && (
								<ul className="list-disc space-y-1 pl-5">
									{result.warnings.map((warning) => (
										<li key={warning}>{warning}</li>
									))}
								</ul>
							)}
						</div>
						<div className="flex flex-wrap gap-2">
							<Button type="button" disabled={!result} onClick={() => result && save(result.url, "qr-code.png")}>
								<Download className="h-4 w-4" aria-hidden="true" />
								Download PNG
							</Button>
							<Button type="button" variant="outline" disabled={!result} onClick={() => void saveSvg()}>
								<Download className="h-4 w-4" aria-hidden="true" />
								Download SVG
							</Button>
						</div>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
