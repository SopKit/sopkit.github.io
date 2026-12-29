"use client";

import { useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import { ToolDropzone, ToolField, ToolFileBar, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { ASCII_SETS, asciiRows, CHAR_ASPECT, samplePixels, toAscii, type AsciiPage, type AsciiSet } from "@/lib/image/ascii-art";
import { CheckRow, ChoiceRow, CopyButton } from "./writer-kit";

const PAGES: { value: AsciiPage; label: string }[] = [
	{ value: "light", label: "Light page, dark letters" },
	{ value: "dark", label: "Dark page, light letters" },
];
const MONO = "'Courier New', Courier, 'Liberation Mono', monospace";

/** One averaged pixel for each character. Halving in steps keeps thin lines that a single jump would lose. */
function shrink(image: HTMLImageElement, columns: number): { pixels: Uint8ClampedArray; rows: number } {
	const rows = asciiRows(image.naturalWidth, image.naturalHeight, columns);
	let source: CanvasImageSource = image;
	let width = Math.min(image.naturalWidth, 2048);
	let height = Math.max(1, Math.round((width * image.naturalHeight) / image.naturalWidth));
	for (;;) {
		const isLast = width <= columns * 2;
		const canvas = document.createElement("canvas");
		canvas.width = isLast ? columns : width;
		canvas.height = isLast ? rows : height;
		const ctx = canvas.getContext("2d", { willReadFrequently: isLast });
		if (!ctx) throw new Error("no canvas");
		ctx.imageSmoothingQuality = "high";
		ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
		if (isLast) return { pixels: ctx.getImageData(0, 0, columns, rows).data, rows };
		source = canvas;
		width = Math.max(columns, Math.floor(width / 2));
		height = Math.max(1, Math.floor(height / 2));
	}
}

function save(blob: Blob, name: string) {
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = name;
	document.body.appendChild(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export default function AsciiArtGeneratorTool() {
	const [picture, setPicture] = useState<{ image: HTMLImageElement; url: string; file: File } | null>(null);
	const [columns, setColumns] = useState(80);
	const [contrast, setContrast] = useState(1);
	const [set, setSet] = useState<AsciiSet>("standard");
	const [page, setPage] = useState<AsciiPage>("light");
	const [isInverted, setIsInverted] = useState(false);
	const [error, setError] = useState("");

	useEffect(() => () => {
		if (picture) URL.revokeObjectURL(picture.url);
	}, [picture]);

	const open = async (file: File) => {
		setError("");
		const url = URL.createObjectURL(file);
		const image = new Image();
		image.src = url;
		try {
			await image.decode();
			if (!image.naturalWidth) throw new Error("empty");
			setPicture({ image, url, file });
		} catch {
			URL.revokeObjectURL(url);
			setError(`${file.name} could not be read as a picture. Choose a JPG, PNG, WebP or GIF file.`);
		}
	};

	const pixels = useMemo(() => (picture ? shrink(picture.image, columns).pixels : samplePixels(columns)), [picture, columns]);
	const text = useMemo(() => toAscii(pixels, columns, { set, page, contrast, isInverted }), [pixels, columns, set, page, contrast, isInverted]);
	const lines = text.split("\n");
	const baseName = picture ? picture.file.name.replace(/\.[^.]+$/, "") : "ascii-ball";
	const colors = page === "light" ? { color: "#111111", background: "#ffffff" } : { color: "#f5f5f5", background: "#111111" };

	const savePng = () => {
		const size = 16;
		const canvas = document.createElement("canvas");
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		ctx.font = `${size}px ${MONO}`;
		const cell = ctx.measureText("M").width;
		const lineHeight = cell / CHAR_ASPECT;
		canvas.width = Math.ceil(cell * columns + 32);
		canvas.height = Math.ceil(lineHeight * lines.length + 32);
		ctx.fillStyle = colors.background;
		ctx.fillRect(0, 0, canvas.width, canvas.height);
		ctx.fillStyle = colors.color;
		ctx.font = `${size}px ${MONO}`;
		ctx.textBaseline = "top";
		lines.forEach((line, y) => {
			[...line].forEach((sign, x) => {
				if (sign !== " ") ctx.fillText(sign, 16 + x * cell, 16 + y * lineHeight);
			});
		});
		canvas.toBlob((blob) => blob && save(blob, `${baseName}-ascii.png`), "image/png");
	};

	return (
		<ToolShell>
			{picture ? (
				<ToolFileBar>
					<div className="flex min-w-0 items-center gap-3">
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img src={picture.url} alt="" className="h-12 w-12 rounded-xl object-contain" />
						<span className="min-w-0 truncate text-sm text-(--color-text-primary)">{picture.file.name}</span>
					</div>
					<Button type="button" variant="outline" size="sm" onClick={() => setPicture(null)}>
						Use another picture
					</Button>
				</ToolFileBar>
			) : (
				<ToolDropzone title="Choose a picture" subtitle="JPG, PNG, WebP or GIF. A clear subject on a plain ground works best." accept="image/*" onFiles={([file]) => file && void open(file)} />
			)}
			{error && (
				<p role="alert" className="text-sm text-(--color-text-error)">
					{error}
				</p>
			)}
			<ToolPanel>
				<ToolSectionTitle title="Settings" />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<ToolField label={`Characters in a line: ${columns}`}>
						<Slider aria-label="Characters in a line" value={[columns]} onValueChange={([value]: number[]) => setColumns(value)} min={20} max={200} step={1} />
					</ToolField>
					<ToolField label={`Contrast: ${contrast.toFixed(1)}`}>
						<Slider aria-label="Contrast" value={[contrast]} onValueChange={([value]: number[]) => setContrast(value)} min={0.5} max={3} step={0.1} />
					</ToolField>
					<ChoiceRow label="Signs" value={set} onChange={(next) => setSet(next)} options={ASCII_SETS} />
					<ChoiceRow label="Where you will show it" value={page} onChange={(next) => setPage(next)} options={PAGES} />
				</div>
				<CheckRow label="Swap light and dark, like a negative" checked={isInverted} onChange={setIsInverted} />
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="Your text picture" subtitle={`${columns} characters wide, ${lines.length} lines${picture ? "" : ". This ball is an example"}`} />
				<div className="flex flex-wrap gap-2">
					<CopyButton text={text} />
					<Button type="button" variant="outline" size="sm" onClick={() => save(new Blob([`${text}\n`], { type: "text/plain;charset=utf-8" }), `${baseName}-ascii.txt`)}>
						<Download className="h-4 w-4" aria-hidden="true" />
						Save .txt
					</Button>
					<Button type="button" variant="outline" size="sm" onClick={savePng}>
						<Download className="h-4 w-4" aria-hidden="true" />
						Save PNG
					</Button>
				</div>
				{/* One line of text always fills the box, whatever the number of characters. */}
				<div className="overflow-hidden rounded-xl border border-(--color-border)" style={{ containerType: "inline-size", ...colors }}>
					<pre
						role="img"
						aria-label={picture ? `${picture.file.name} drawn with text` : "A shaded ball drawn with text"}
						style={{ fontFamily: MONO, fontSize: `calc((100cqw - 16px) / ${(columns * 0.602).toFixed(2)})`, lineHeight: 0.6 / CHAR_ASPECT, padding: 8, margin: 0, whiteSpace: "pre", letterSpacing: 0, background: "transparent", color: "inherit" }}
					>
						{text}
					</pre>
				</div>
				<p className="text-xs text-(--color-text-secondary)">Paste it where every letter has the same width, such as a code block, or the lines will not meet.</p>
			</ToolPanel>
		</ToolShell>
	);
}
