"use client";

/**
 * @file src/components/tools/exam/Framer.tsx
 * @description Lets the visitor place a photo inside a fixed box by dragging or
 * with sliders. The dashed oval is drawn on top of the preview only.
 */

import * as React from "react";

import { DS, ToolPreviewFrame } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import type { OpenedPhoto } from "@/lib/exam/exam-canvas";
import { CENTRED, cropRect, dragFraming, type Framing, MAX_ZOOM } from "@/lib/exam/frame";

export interface FramerWords {
	frameHelp: string;
	zoom: string;
	sideways: string;
	upDown: string;
	center: string;
}

const ENGLISH: FramerWords = {
	frameHelp: "Drag the picture, or use the sliders. The dashed oval marks a head from hair to chin. It is a guide and is not saved in the file.",
	zoom: "Zoom",
	sideways: "Left or right",
	upDown: "Up or down",
	center: "Center again",
};

export function Framer({
	photo,
	box,
	framing,
	onFraming,
	faceShare,
	words = ENGLISH,
}: {
	photo: OpenedPhoto;
	box: { width: number; height: number };
	framing: Framing;
	onFraming: (next: Framing) => void;
	faceShare?: number;
	words?: FramerWords;
}) {
	const ref = React.useRef<HTMLCanvasElement>(null);
	const from = React.useRef<{ x: number; y: number; framing: Framing } | null>(null);
	const scale = 560 / Math.max(box.width, box.height);
	const view = { width: Math.max(1, Math.round(box.width * scale)), height: Math.max(1, Math.round(box.height * scale)) };

	React.useEffect(() => {
		const canvas = ref.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx) return;
		const crop = cropRect(photo.canvas, box, framing);
		ctx.imageSmoothingQuality = "high";
		ctx.fillStyle = "#ffffff";
		ctx.fillRect(0, 0, canvas.width, canvas.height);
		ctx.drawImage(photo.canvas, crop.x, crop.y, crop.width, crop.height, 0, 0, canvas.width, canvas.height);
	});

	const percent = (value: number) => Math.round(value * 100);
	const faceHeight = (faceShare ?? 0) * 100;
	const faceWidth = Math.min(86, (faceHeight * 0.74 * box.height) / box.width);
	return (
		<div className="space-y-4">
			<ToolPreviewFrame className="flex justify-center">
				<div className="relative w-fit">
					<canvas
						ref={ref}
						width={view.width}
						height={view.height}
						role="img"
						aria-label="Preview of the framed photo"
						className="h-auto max-h-80 max-w-full cursor-grab touch-none border border-(--color-border-emphasized) active:cursor-grabbing"
						onPointerDown={(event) => {
							event.currentTarget.setPointerCapture(event.pointerId);
							from.current = { x: event.clientX, y: event.clientY, framing };
						}}
						onPointerMove={(event) => {
							if (!from.current) return;
							const shown = event.currentTarget.getBoundingClientRect();
							const dx = (event.clientX - from.current.x) / shown.width;
							const dy = (event.clientY - from.current.y) / shown.height;
							onFraming(dragFraming(photo.canvas, box, from.current.framing, dx, dy));
						}}
						onPointerUp={() => {
							from.current = null;
						}}
						onPointerCancel={() => {
							from.current = null;
						}}
					/>
					{faceShare && (
						<div
							aria-hidden="true"
							className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 border-2 border-dashed border-white mix-blend-difference"
							style={{ height: `${faceHeight}%`, width: `${faceWidth}%`, borderRadius: "50%" }}
						/>
					)}
				</div>
			</ToolPreviewFrame>
			<p className="text-xs text-(--color-text-secondary)">{words.frameHelp}</p>
			<div className="grid gap-4 sm:grid-cols-3">
				<Dial label={words.zoom} shown={`${framing.zoom.toFixed(2)}×`}>
					<Slider
						aria-label={words.zoom}
						min={100}
						max={MAX_ZOOM * 100}
						step={5}
						value={[percent(framing.zoom)]}
						onValueChange={([value]) => onFraming({ ...framing, zoom: value / 100 })}
					/>
				</Dial>
				<Dial label={words.sideways} shown={`${percent(framing.x)}%`}>
					<Slider
						aria-label={words.sideways}
						min={0}
						max={100}
						value={[percent(framing.x)]}
						onValueChange={([value]) => onFraming({ ...framing, x: value / 100 })}
					/>
				</Dial>
				<Dial label={words.upDown} shown={`${percent(framing.y)}%`}>
					<Slider
						aria-label={words.upDown}
						min={0}
						max={100}
						value={[percent(framing.y)]}
						onValueChange={([value]) => onFraming({ ...framing, y: value / 100 })}
					/>
				</Dial>
			</div>
			<Button type="button" size="sm" variant="ghost" onClick={() => onFraming(CENTRED)}>
				{words.center}
			</Button>
		</div>
	);
}

function Dial({ label, shown, children }: { label: string; shown: string; children: React.ReactNode }) {
	return (
		<div className={DS.field.wrapper}>
			<div className="flex justify-between text-xs text-(--color-text-secondary)">
				<span>{label}</span>
				<span className="font-mono">{shown}</span>
			</div>
			{children}
		</div>
	);
}
