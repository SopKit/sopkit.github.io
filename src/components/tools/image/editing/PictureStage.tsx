"use client";

import { type KeyboardEvent, type PointerEvent as ReactPointerEvent, useEffect, useId, useRef, useState } from "react";
import { type Box, boxBetween, type Handle, HANDLES, moveBox, resizeBox, type Size, snapBox } from "@/lib/image/crop-box";
import { cn } from "@/lib/utils";

/** Longest side of the drawing on screen, in canvas pixels. The saved file is always drawn at full size. */
const PREVIEW_SIDE = 1400;

export const previewScale = ({ width, height }: Size): number => Math.min(1, PREVIEW_SIDE / Math.max(width, height));

export interface StageBox {
	id: string;
	box: Box;
	/** Read out by screen readers, for example "Crop frame". */
	label: string;
	/** Text and logos are moved only; their size comes from their own settings. */
	fixedSize?: boolean;
}

interface Drag {
	id: string;
	/** null = move the box, "new" = draw one. */
	handle: Handle | null | "new";
	isLoose: boolean;
	startX: number;
	startY: number;
	from: Box;
}

const HANDLE_NAMES: Record<Handle, string> = {
	nw: "top left corner",
	n: "top edge",
	ne: "top right corner",
	e: "right edge",
	se: "bottom right corner",
	s: "bottom edge",
	sw: "bottom left corner",
	w: "left edge",
};
const HANDLE_AT: Record<Handle, string> = {
	nw: "left-0 top-0 cursor-nwse-resize",
	n: "left-1/2 top-0 cursor-ns-resize",
	ne: "left-full top-0 cursor-nesw-resize",
	e: "left-full top-1/2 cursor-ew-resize",
	se: "left-full top-full cursor-nwse-resize",
	s: "left-1/2 top-full cursor-ns-resize",
	sw: "left-0 top-full cursor-nesw-resize",
	w: "left-0 top-1/2 cursor-ew-resize",
};
const MOVES: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/** Text and logos may hang over an edge, as long as their middle stays on the picture. */
const moveLoose = (box: Box, dx: number, dy: number, size: Size): Box => ({
	...box,
	x: Math.round(Math.min(size.width - box.width / 2, Math.max(-box.width / 2, box.x + dx))),
	y: Math.round(Math.min(size.height - box.height / 2, Math.max(-box.height / 2, box.y + dy))),
});

/**
 * Shows a picture and the boxes on it. Boxes can be dragged with a mouse, a
 * pen or a finger, and moved with the arrow keys once they have focus; Shift
 * with an arrow key resizes. Works in picture pixels throughout.
 */
export function PictureStage({
	size,
	paint,
	boxes,
	activeId,
	ratio = null,
	shadeOutside = false,
	help,
	label,
	onActivate,
	onChange,
	onDraw,
	onRemove,
}: {
	size: Size;
	/** Draws the picture. Called again whenever this function changes; `scale` turns picture pixels into canvas pixels. */
	paint: (ctx: CanvasRenderingContext2D, scale: number) => void;
	boxes: StageBox[];
	activeId?: string | null;
	ratio?: number | null;
	/** Darkens everything outside the first box, for cropping. */
	shadeOutside?: boolean;
	help: string;
	label: string;
	onActivate?: (id: string) => void;
	onChange?: (id: string, box: Box) => void;
	/** Dragging on an empty part of the picture draws a new box. */
	onDraw?: (box: Box) => void;
	onRemove?: (id: string) => void;
}) {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const frameRef = useRef<HTMLDivElement>(null);
	const drag = useRef<Drag | null>(null);
	const [draft, setDraft] = useState<Box | null>(null);
	const [shown, setShown] = useState(0);
	const helpId = useId();
	const scale = previewScale(size);

	useEffect(() => {
		const canvas = canvasRef.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx) return;
		canvas.width = Math.max(1, Math.round(size.width * scale));
		canvas.height = Math.max(1, Math.round(size.height * scale));
		ctx.imageSmoothingQuality = "high";
		paint(ctx, scale);
	}, [paint, size.width, size.height, scale]);

	useEffect(() => {
		const frame = frameRef.current;
		if (!frame) return;
		const observer = new ResizeObserver(() => setShown(frame.clientWidth));
		observer.observe(frame);
		return () => observer.disconnect();
	}, []);

	/** Picture pixels for one screen pixel. */
	const perPixel = () => size.width / (frameRef.current?.getBoundingClientRect().width || size.width);
	const pointAt = (event: ReactPointerEvent) => {
		const rect = frameRef.current?.getBoundingClientRect();
		return { x: (event.clientX - (rect?.left ?? 0)) * perPixel(), y: (event.clientY - (rect?.top ?? 0)) * perPixel() };
	};

	const begin = (event: ReactPointerEvent<HTMLElement>, id: string, handle: Drag["handle"], from: Box, isLoose = false) => {
		if (event.button !== 0) return;
		event.stopPropagation();
		event.currentTarget.setPointerCapture(event.pointerId);
		drag.current = { id, handle, isLoose, startX: event.clientX, startY: event.clientY, from };
		if (handle !== "new") onActivate?.(id);
	};
	const move = (event: ReactPointerEvent<HTMLElement>) => {
		const now = drag.current;
		if (!now) return;
		event.stopPropagation();
		if (now.handle === "new") {
			setDraft(snapBox(boxBetween({ x: now.from.x, y: now.from.y }, pointAt(event), size), size));
			return;
		}
		const dx = (event.clientX - now.startX) * perPixel();
		const dy = (event.clientY - now.startY) * perPixel();
		if (now.isLoose) {
			onChange?.(now.id, moveLoose(now.from, dx, dy, size));
			return;
		}
		const next = now.handle === null ? moveBox(now.from, dx, dy, size) : resizeBox(now.from, now.handle, dx, dy, size, ratio);
		onChange?.(now.id, snapBox(next, size));
	};
	const end = (event: ReactPointerEvent<HTMLElement>) => {
		const now = drag.current;
		drag.current = null;
		if (now?.handle !== "new") return;
		setDraft(null);
		if (event.type === "pointercancel") return;
		// A tap or a tiny slip is not an area.
		const travelled = Math.hypot(event.clientX - now.startX, event.clientY - now.startY);
		if (travelled > 6) onDraw?.(snapBox(boxBetween({ x: now.from.x, y: now.from.y }, pointAt(event), size), size));
	};

	const onKeyDown = (event: KeyboardEvent, item: StageBox) => {
		if (onRemove && (event.key === "Delete" || event.key === "Backspace")) {
			event.preventDefault();
			onRemove(item.id);
			return;
		}
		const direction = MOVES[event.key];
		if (!direction) return;
		event.preventDefault();
		// About a hundredth of the picture per press; with Ctrl or Alt, one pixel.
		const step = event.ctrlKey || event.altKey ? 1 : Math.max(1, Math.round(Math.max(size.width, size.height) / 100));
		const [dx, dy] = [direction[0] * step, direction[1] * step];
		if (item.fixedSize) {
			onChange?.(item.id, moveLoose(item.box, dx, dy, size));
			return;
		}
		const handle: Handle = ratio === null ? "se" : dx !== 0 ? "e" : "s";
		const next = event.shiftKey ? resizeBox(item.box, handle, dx, dy, size, ratio) : moveBox(item.box, dx, dy, size);
		onChange?.(item.id, snapBox(next, size));
	};

	const place = (box: Box) => ({
		left: `${(box.x / size.width) * 100}%`,
		top: `${(box.y / size.height) * 100}%`,
		width: `${(box.width / size.width) * 100}%`,
		height: `${(box.height / size.height) * 100}%`,
	});

	return (
		<div className="space-y-2">
			<div className="flex justify-center px-3 py-3">
				<div
					ref={frameRef}
					role="group"
					aria-label={label}
					aria-describedby={helpId}
					className={cn("relative select-none", onDraw && "cursor-crosshair touch-none")}
					style={{ width: `min(100%, calc(62dvh * ${size.width / size.height}))`, aspectRatio: `${size.width} / ${size.height}` }}
					onPointerDown={onDraw ? (event) => begin(event, "", "new", { ...pointAt(event), width: 0, height: 0 }) : undefined}
					onPointerMove={onDraw ? move : undefined}
					onPointerUp={onDraw ? end : undefined}
					onPointerCancel={onDraw ? end : undefined}
				>
					<canvas ref={canvasRef} aria-hidden="true" className="sopkit-checker absolute inset-0 h-full w-full" />
					{shadeOutside && boxes[0] && (
						<div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
							<div className="absolute shadow-[0_0_0_200vmax_rgba(0,0,0,0.55)]" style={place(boxes[0].box)}>
								<div className="absolute inset-y-0 left-1/3 right-1/3 border-x border-white/50" />
								<div className="absolute inset-x-0 bottom-1/3 top-1/3 border-y border-white/50" />
							</div>
						</div>
					)}
					{boxes.map((item) => {
						const { box } = item;
						const isActive = boxes.length === 1 || item.id === activeId;
						const screenWidth = (box.width / size.width) * shown;
						const screenHeight = (box.height / size.width) * shown;
						const handles = HANDLES.filter((handle) =>
							handle.length === 2 ? true : handle === "n" || handle === "s" ? screenWidth > 96 : screenHeight > 96,
						);
						return (
							<div
								key={item.id}
								role="group"
								tabIndex={0}
								aria-label={`${item.label}: ${Math.round(box.width)} by ${Math.round(box.height)} pixels, ${box.x} from the left, ${box.y} from the top`}
								aria-describedby={helpId}
								onKeyDown={(event) => onKeyDown(event, item)}
								onFocus={() => onActivate?.(item.id)}
								onPointerDown={(event) => begin(event, item.id, null, box, item.fixedSize)}
								onPointerMove={move}
								onPointerUp={end}
								onPointerCancel={end}
								className={cn(
									"absolute cursor-move touch-none outline-1 outline-black/60",
									isActive ? "border-2 border-white" : "border border-dashed border-white",
									"focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)",
								)}
								style={place(box)}
							>
								{isActive &&
									!item.fixedSize &&
									handles.map((handle) => (
										<button
											key={handle}
											type="button"
											tabIndex={-1}
											aria-label={`Drag the ${HANDLE_NAMES[handle]}`}
											onPointerDown={(event) => begin(event, item.id, handle, box)}
											onPointerMove={move}
											onPointerUp={end}
											onPointerCancel={end}
											className={cn("absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 touch-none items-center justify-center", HANDLE_AT[handle])}
										>
											<span className="block h-3.5 w-3.5 border border-black/70 bg-white" />
										</button>
									))}
							</div>
						);
					})}
					{draft && <div aria-hidden="true" className="pointer-events-none absolute border-2 border-dashed border-white outline-1 outline-black/60" style={place(draft)} />}
				</div>
			</div>
			<p id={helpId} className="text-center text-xs text-(--color-text-secondary)">
				{help}
			</p>
		</div>
	);
}
