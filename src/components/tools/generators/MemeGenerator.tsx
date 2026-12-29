"use client";

import { Download } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
	ToolDropzone,
	ToolField,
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
import { Textarea } from "@/components/ui/textarea";
import { trackToolAction } from "@/lib/analytics";
import { fitText } from "@/lib/image/meme-text";
import { baseName, decodePhoto, saveBlob } from "@/lib/image/print-render";
import { drawableSize, releaseDrawable } from "@/lib/image/resize-canvas";

const TOOL_ID = "meme-generator";
const LONGEST_SIDE = 2400;
const FONT = 'Impact, Haettenschweiler, "Arial Narrow Bold", "Roboto Condensed", system-ui, sans-serif';

const BACKDROPS = [
	{ name: "Blue", color: "#4f6fd9" },
	{ name: "Black", color: "#15161c" },
	{ name: "Red", color: "#d9483b" },
	{ name: "Green", color: "#2d6a4f" },
	{ name: "Yellow", color: "#f2c037" },
];

type Style = "over" | "bar";
interface Picture {
	name: string;
	canvas: HTMLCanvasElement;
}
interface Meme {
	style: Style;
	top: string;
	bottom: string;
	capitals: boolean;
	size: number;
	color: string;
}

function drawMeme(canvas: HTMLCanvasElement, picture: Picture | null, backdrop: string, meme: Meme): void {
	const ctx = canvas.getContext("2d");
	if (!ctx) return;
	const width = picture?.canvas.width ?? 1200;
	const height = picture?.canvas.height ?? 900;
	const measure = (text: string) => ctx.measureText(text).width / 100;
	const words = (text: string) => (meme.capitals && meme.style === "over" ? text.toUpperCase() : text);
	const margin = width * 0.04;
	const largest = (Math.min(width, height) * meme.size) / 100;

	if (meme.style === "bar") {
		const letter = "600 100px Arial, Helvetica, system-ui, sans-serif";
		ctx.font = letter;
		const caption = [meme.top, meme.bottom].filter((text) => text.trim()).join("\n");
		const { lines, size } = fitText(caption, { width: width - margin * 2, height: height * 0.6 }, largest * 0.7, measure, 1.25);
		const bar = lines.length ? Math.round(lines.length * size * 1.25 + margin * 1.4) : 0;
		canvas.width = width;
		canvas.height = height + bar;
		ctx.fillStyle = "#ffffff";
		ctx.fillRect(0, 0, width, bar);
		ctx.fillStyle = "#111111";
		ctx.font = letter.replace("100px", `${size}px`);
		ctx.textBaseline = "middle";
		for (const [index, line] of lines.entries()) ctx.fillText(line, margin, margin * 0.7 + (index + 0.5) * size * 1.25);
		if (picture) ctx.drawImage(picture.canvas, 0, bar);
		else {
			ctx.fillStyle = backdrop;
			ctx.fillRect(0, bar, width, height);
		}
		return;
	}

	canvas.width = width;
	canvas.height = height;
	if (picture) ctx.drawImage(picture.canvas, 0, 0);
	else {
		ctx.fillStyle = backdrop;
		ctx.fillRect(0, 0, width, height);
	}
	const write = (text: string, atTop: boolean) => {
		ctx.font = `bold 100px ${FONT}`;
		const { lines, size } = fitText(words(text), { width: width - margin * 2, height: height * 0.42 }, largest, measure);
		ctx.font = `bold ${size}px ${FONT}`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.lineJoin = "round";
		ctx.lineWidth = size * 0.14;
		ctx.strokeStyle = "#000000";
		ctx.fillStyle = meme.color;
		for (const [index, line] of lines.entries()) {
			const fromEdge = margin * 0.6 + (atTop ? index + 0.5 : lines.length - index - 0.5) * size * 1.1;
			const y = atTop ? fromEdge : height - fromEdge;
			ctx.strokeText(line, width / 2, y);
			ctx.fillText(line, width / 2, y);
		}
	};
	write(meme.top, true);
	write(meme.bottom, false);
}

export default function MemeGenerator() {
	const [picture, setPicture] = useState<Picture | null>(null);
	const [backdrop, setBackdrop] = useState(BACKDROPS[0].color);
	const [meme, setMeme] = useState<Meme>({ style: "over", top: "When the code works", bottom: "And nobody knows why", capitals: true, size: 12, color: "#ffffff" });
	const [error, setError] = useState("");
	const canvas = useRef<HTMLCanvasElement>(null);
	const change = (patch: Partial<Meme>) => setMeme((old) => ({ ...old, ...patch }));

	useEffect(() => {
		if (canvas.current) drawMeme(canvas.current, picture, backdrop, meme);
	}, [picture, backdrop, meme]);

	const open = async (file: File) => {
		setError("");
		try {
			const photo = await decodePhoto(file);
			const size = drawableSize(photo);
			const scale = Math.min(1, LONGEST_SIDE / Math.max(size.width, size.height));
			const copy = document.createElement("canvas");
			copy.width = Math.max(1, Math.round(size.width * scale));
			copy.height = Math.max(1, Math.round(size.height * scale));
			copy.getContext("2d")?.drawImage(photo, 0, 0, copy.width, copy.height);
			releaseDrawable(photo);
			setPicture({ name: file.name, canvas: copy });
		} catch (reason) {
			setError(reason instanceof Error ? reason.message : String(reason));
		}
	};

	const save = (type: "image/png" | "image/jpeg") => {
		canvas.current?.toBlob(
			(blob) => {
				if (!blob) return setError("The browser could not save the picture.");
				saveBlob(blob, `${picture ? baseName(picture.name) : "my"}-meme.${type === "image/png" ? "png" : "jpg"}`);
				trackToolAction(TOOL_ID, "download", { format: type });
			},
			type,
			0.9,
		);
	};

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolPreviewFrame className="flex justify-center overflow-hidden">
							<canvas ref={canvas} role="img" aria-label={`Meme. ${meme.top} ${meme.bottom}`} className="h-auto max-h-[34rem] max-w-full" />
						</ToolPreviewFrame>
						<div className="flex flex-wrap gap-2">
							<Button type="button" onClick={() => save("image/jpeg")}>
								<Download aria-hidden="true" className="h-4 w-4" />
								Download JPG
							</Button>
							<Button type="button" variant="outline" onClick={() => save("image/png")}>
								<Download aria-hidden="true" className="h-4 w-4" />
								Download PNG
							</Button>
						</div>
						{error && (
							<div role="alert" className="rounded-(--radius-element) border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
								{error}
							</div>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolModeTabs
							ariaLabel="Where the text goes"
							value={meme.style}
							onChange={(value) => change({ style: value as Style })}
							tabs={[
								{ value: "over", label: "On picture" },
								{ value: "bar", label: "White bar" },
							]}
						/>
						<ToolField label="Top text" htmlFor="meme-top">
							<Textarea id="meme-top" rows={2} value={meme.top} onChange={(event) => change({ top: event.target.value })} />
						</ToolField>
						<ToolField label="Bottom text" htmlFor="meme-bottom">
							<Textarea id="meme-bottom" rows={2} value={meme.bottom} onChange={(event) => change({ bottom: event.target.value })} />
						</ToolField>
						<div className="space-y-2">
							<Label htmlFor="meme-size">Largest text size: {meme.size}%</Label>
							<Slider id="meme-size" aria-label="Largest text size" min={4} max={24} value={[meme.size]} onValueChange={([size]) => change({ size })} />
							<p className="text-xs text-(--color-text-secondary)">Long captions wrap and shrink until they fit.</p>
						</div>
						{meme.style === "over" && (
							<>
								<div className="flex items-center justify-between gap-3">
									<Label htmlFor="meme-capitals">Capital letters</Label>
									<Switch id="meme-capitals" checked={meme.capitals} onCheckedChange={(capitals) => change({ capitals })} />
								</div>
								<ToolField label="Text colour" htmlFor="meme-color">
									<Input id="meme-color" type="color" value={meme.color} onChange={(event) => change({ color: event.target.value })} className="h-11 w-20 cursor-pointer p-1" />
								</ToolField>
							</>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
			<ToolPanel>
				<ToolSectionTitle title="Picture" />
				<ToolDropzone
					title={picture ? "Drop another picture or click to browse" : "Drop your own picture or click to browse"}
					subtitle="Keeps its shape and size, up to 2,400 px on the longer side"
					accept="image/*,.heic,.heif"
					onFiles={([file]) => void open(file)}
				/>
				<div className="flex flex-wrap items-center gap-2">
					<span className="text-sm">Or a plain colour:</span>
					{BACKDROPS.map((item) => (
						<Button
							key={item.name}
							type="button"
							variant="outline"
							size="sm"
							aria-pressed={!picture && backdrop === item.color}
							onClick={() => {
								setPicture(null);
								setBackdrop(item.color);
							}}
						>
							<span aria-hidden="true" className="h-3.5 w-3.5 rounded-(--radius-full) border border-(--color-border-emphasized)" style={{ background: item.color }} />
							{item.name}
						</Button>
					))}
				</div>
			</ToolPanel>
		</ToolShell>
	);
}
