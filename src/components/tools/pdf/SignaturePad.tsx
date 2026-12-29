"use client";

import { useCallback, useEffect, useRef } from "react";
import { normalizePressure, strokeToPath, type InkPoint, type InkStroke, type PenOptions } from "@/lib/signature/strokes";

/** The pad is always this many units wide, so ink looks the same on any screen. */
const UNITS = 1000;

/** A white area to write on with mouse, finger or pen. The parent keeps the strokes. */
export default function SignaturePad({ strokes, onStroke, pen, color }: { strokes: InkStroke[]; onStroke: (stroke: InkStroke) => void; pen: PenOptions; color: string }) {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const live = useRef<{ id: number; points: InkStroke } | null>(null);

	const paint = useCallback(() => {
		const canvas = canvasRef.current;
		const context = canvas?.getContext("2d");
		if (!canvas || !context) return;
		const place = { scale: canvas.width / UNITS, dx: 0, dy: 0 };
		context.clearRect(0, 0, canvas.width, canvas.height);
		context.fillStyle = color;
		for (const stroke of strokes) context.fill(new Path2D(strokeToPath(stroke, pen, place)));
		if (live.current) context.fill(new Path2D(strokeToPath(normalizePressure(live.current.points), pen, place)));
	}, [strokes, pen, color]);

	const paintNow = useRef(paint);
	useEffect(() => {
		paintNow.current = paint;
		paint();
	}, [paint]);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const fit = () => {
			if (!canvas.clientWidth) return;
			const density = Math.min(3, window.devicePixelRatio || 1);
			canvas.width = Math.round(canvas.clientWidth * density);
			canvas.height = Math.round(canvas.clientHeight * density);
			paintNow.current();
		};
		fit();
		if (typeof ResizeObserver === "undefined") return;
		const observer = new ResizeObserver(fit);
		observer.observe(canvas);
		return () => observer.disconnect();
	}, []);

	const pointOf = (event: PointerEvent): InkPoint => {
		const canvas = canvasRef.current as HTMLCanvasElement;
		const area = canvas.getBoundingClientRect();
		const scale = UNITS / canvas.clientWidth;
		return {
			x: (event.clientX - area.left - canvas.clientLeft) * scale,
			y: (event.clientY - area.top - canvas.clientTop) * scale,
			t: event.timeStamp,
			pressure: event.pointerType === "pen" ? event.pressure : null,
		};
	};
	const end = (event: React.PointerEvent) => {
		if (live.current?.id !== event.pointerId) return;
		const { points } = live.current;
		live.current = null;
		if (event.type === "pointercancel") paint();
		else onStroke(normalizePressure(points));
	};

	return (
		<div className="rounded-(--radius-container) bg-white" style={{ colorScheme: "light" }}>
			<canvas
				ref={canvasRef}
				role="img"
				aria-label={strokes.length ? `Signature with ${strokes.length} ${strokes.length === 1 ? "stroke" : "strokes"}` : "Empty signature area. Sign here with a mouse, finger or pen."}
				className="block aspect-[5/2] w-full cursor-crosshair touch-none select-none rounded-(--radius-container) border border-(--color-border-emphasized)"
				style={{ WebkitTouchCallout: "none", WebkitUserSelect: "none" }}
				onContextMenu={(event) => event.preventDefault()}
				onPointerDown={(event) => {
					if (live.current || event.button !== 0) return;
					event.preventDefault();
					event.currentTarget.setPointerCapture(event.pointerId);
					live.current = { id: event.pointerId, points: [pointOf(event.nativeEvent)] };
					paint();
				}}
				onPointerMove={(event) => {
					if (live.current?.id !== event.pointerId) return;
					const batch = event.nativeEvent.getCoalescedEvents?.() ?? [];
					for (const step of batch.length ? batch : [event.nativeEvent]) live.current.points.push(pointOf(step));
					paint();
				}}
				onPointerUp={end}
				onPointerCancel={end}
			/>
		</div>
	);
}
