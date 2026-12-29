"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToolPreviewFrame } from "@/components/tools/shared/design-system";
import { cn } from "@/lib/utils";
import type { StageBox } from "./PdfStage";
import { drawPage, type PdfView } from "./usePdfView";

/**
 * A page picture with things of different kinds on it: text, boxes, notes,
 * form fields. All positions are points from the top left corner of the page
 * as the reader sees it. Inside the board, `calc(var(--pt) * 12)` is 12 points
 * at the current size of the picture.
 */
export interface BoardItem extends StageBox {
	id: string;
	/** Read out by screen readers, for example "Text: Asha Verma". */
	label: string;
	resizable?: boolean;
	/** Height divided by width that resizing keeps. */
	ratio?: number;
	className?: string;
	content?: ReactNode;
}

export interface BoardPoint {
	x: number;
	y: number;
}

interface PdfBoardProps {
	view: PdfView;
	page: number;
	onPage: (page: number) => void;
	items: BoardItem[];
	selected: string;
	onSelect: (id: string) => void;
	onMove: (id: string, box: StageBox) => void;
	onRemove: (id: string) => void;
	/** What the visitor does on a free spot: click it, drag a box, or draw a line. While drawing, lines can start on other items. */
	mode: "point" | "box" | "path";
	onPoint?: (point: BoardPoint) => void;
	onBox?: (box: StageBox) => void;
	onPath?: (points: BoardPoint[]) => void;
	/** Also report a drag that is only wide or only high, as when a line of text is marked. */
	flat?: boolean;
	/** Look of the box or line while it is being drawn. */
	draftClass?: string;
	pen?: { color: string; width: number };
	onSize?: (size: { width: number; height: number }) => void;
}

type Drag = { id: string; kind: "move" | "size"; startX: number; startY: number; box: BoardItem } | { kind: "box" | "path"; startX: number; startY: number; over?: string };

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(max, min), Math.max(min, value));

export default function PdfBoard({ view, page, onPage, items, selected, onSelect, onMove, onRemove, mode, onPoint, onBox, onPath, flat, draftClass, pen, onSize }: PdfBoardProps) {
	const holder = useRef<HTMLDivElement>(null);
	const surface = useRef<HTMLDivElement>(null);
	const drag = useRef<Drag | null>(null);
	const [size, setSize] = useState<{ width: number; height: number } | null>(null);
	const [moved, setMoved] = useState<{ id: string; box: StageBox } | null>(null);
	const [draftBox, setDraftBox] = useState<StageBox | null>(null);
	const [draftPath, setDraftPath] = useState<BoardPoint[]>([]);
	const [failed, setFailed] = useState(false);
	const report = useRef(onSize);
	report.current = onSize;

	useEffect(() => {
		let cancelled = false;
		setFailed(false);
		(async () => {
			try {
				const sheet = await view.getPage(page);
				const { width, height } = sheet.getViewport({ scale: 1 });
				const canvas = await drawPage(view, page - 1, 1400, 1900);
				if (cancelled || !holder.current) return;
				canvas.className = "block h-auto w-full bg-white";
				canvas.setAttribute("role", "img");
				canvas.setAttribute("aria-label", `Page ${page}`);
				holder.current.replaceChildren(canvas);
				setSize({ width, height });
				report.current?.({ width, height });
			} catch {
				if (!cancelled) setFailed(true);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [view, page]);

	const pointOf = (event: { clientX: number; clientY: number }): BoardPoint => {
		const area = (surface.current as HTMLDivElement).getBoundingClientRect();
		const { width, height } = size as { width: number; height: number };
		return { x: clamp(((event.clientX - area.left) / area.width) * width, 0, width), y: clamp(((event.clientY - area.top) / area.height) * height, 0, height) };
	};
	const fit = (box: StageBox, ratio?: number): StageBox => {
		const { width, height } = size as { width: number; height: number };
		const w = clamp(box.width, 4, width);
		const h = clamp(ratio ? w * ratio : box.height, 4, height);
		return { width: ratio ? Math.min(w, h / ratio) : w, height: h, x: clamp(box.x, 0, width - w), y: clamp(box.y, 0, height - h) };
	};

	const beginItem = (event: React.PointerEvent, item: BoardItem, kind: "move" | "size") => {
		if (!size || event.button !== 0) return;
		event.preventDefault();
		event.stopPropagation();
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
		const { x, y } = pointOf(event);
		// A box can be drawn across something that is already there. A plain click selects it.
		if (mode === "box" && kind === "move" && selected !== item.id) {
			drag.current = { kind: "box", startX: x, startY: y, over: item.id };
			return;
		}
		(event.currentTarget as HTMLElement).closest<HTMLElement>("[data-item]")?.focus({ preventScroll: true });
		drag.current = { id: item.id, kind, startX: x, startY: y, box: item };
		onSelect(item.id);
	};
	const beginPage = (event: React.PointerEvent) => {
		if (!size || event.button !== 0 || mode === "point") return;
		event.preventDefault();
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
		const { x, y } = pointOf(event);
		drag.current = { kind: mode, startX: x, startY: y };
		if (mode === "path") setDraftPath([{ x, y }]);
	};
	const move = (event: React.PointerEvent) => {
		const live = drag.current;
		if (!live || !size) return;
		const { x, y } = pointOf(event);
		if (live.kind === "box") {
			setDraftBox({ x: Math.min(x, live.startX), y: Math.min(y, live.startY), width: Math.abs(x - live.startX), height: Math.abs(y - live.startY) });
		} else if (live.kind === "path") {
			setDraftPath((points) => {
				const last = points[points.length - 1];
				return last && Math.hypot(last.x - x, last.y - y) < 0.8 ? points : [...points, { x, y }];
			});
		} else if ("box" in live) {
			const [dx, dy] = [x - live.startX, y - live.startY];
			const { box } = live;
			const next = live.kind === "move" ? { ...box, x: box.x + dx, y: box.y + dy } : { ...box, width: Math.min(box.width + dx, size.width - box.x), height: Math.min(box.height + dy, size.height - box.y) };
			setMoved({ id: live.id, box: fit(next, live.kind === "size" ? box.ratio : undefined) });
		}
	};
	const end = (event: React.PointerEvent) => {
		const live = drag.current;
		drag.current = null;
		const dropped = event.type === "pointercancel";
		if (live?.kind === "box" && !dropped) {
			const [wide, high] = [(draftBox?.width ?? 0) >= 3, (draftBox?.height ?? 0) >= 3];
			if (draftBox && (flat ? wide || high : wide && high)) onBox?.(draftBox);
			else if ("over" in live && live.over) (event.currentTarget as HTMLElement).closest<HTMLElement>("[data-item]")?.focus({ preventScroll: true });
		}
		if (live?.kind === "path" && !dropped && draftPath.length > 1) onPath?.(draftPath);
		if (live && "box" in live && moved && !dropped) onMove(moved.id, moved.box);
		setDraftBox(null);
		setDraftPath([]);
		setMoved(null);
	};
	const onKey = (event: React.KeyboardEvent, item: BoardItem) => {
		if (event.target !== event.currentTarget || !size) return;
		if (event.key === "Delete" || event.key === "Backspace") {
			event.preventDefault();
			onRemove(item.id);
			return;
		}
		const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
		if (!step || (event.shiftKey && !item.resizable)) return;
		event.preventDefault();
		const far = event.ctrlKey || event.metaKey ? 1 : 6;
		const box = event.shiftKey ? { ...item, width: item.width + step[0] * far, height: item.height + step[1] * far } : { ...item, x: item.x + step[0] * far, y: item.y + step[1] * far };
		onMove(item.id, fit(box, event.shiftKey ? item.ratio : undefined));
	};
	const place = (box: StageBox): CSSProperties | undefined => (size ? { left: `${(box.x / size.width) * 100}%`, top: `${(box.y / size.height) * 100}%`, width: `${(box.width / size.width) * 100}%`, height: `${(box.height / size.height) * 100}%` } : undefined);
	const pointerProps = { onPointerMove: move, onPointerUp: end, onPointerCancel: end };

	return (
		<div className="space-y-3">
			<ToolPreviewFrame className="bg-(--color-background-muted) p-2 sm:p-3">
				<div className="mx-auto" style={{ maxWidth: size ? `min(100%, calc(85vh * ${size.width / size.height}))` : undefined, containerType: "inline-size" }}>
					{/* biome-ignore lint/a11y/noStaticElementInteractions: everything can also be added and moved with the keyboard */}
					{/* biome-ignore lint/a11y/useKeyWithClickEvents: each tool has an "Add" button for keyboard use */}
					<div
						ref={surface}
						data-board
						className={cn("relative select-none shadow-(--shadow-low)", mode === "point" ? "cursor-pointer" : "cursor-crosshair touch-none")}
						style={size ? ({ "--pt": `calc(100cqw / ${size.width})` } as CSSProperties) : undefined}
						onPointerDown={beginPage}
						{...pointerProps}
						onClick={(event) => {
							if (mode === "point" && size && !(event.target as HTMLElement).closest("[data-item]")) onPoint?.(pointOf(event));
						}}
					>
						<div ref={holder} className="min-h-40" />
						{size &&
							items.map((item) => {
								const box = moved?.id === item.id ? moved.box : item;
								const isSelected = selected === item.id;
								return (
									<div
										key={item.id}
										data-item
										// biome-ignore lint/a11y/noNoninteractiveTabindex: moved with the arrow keys
										tabIndex={0}
										role="group"
										aria-label={`${item.label}. Arrow keys move it${item.resizable ? ", Shift and arrow keys change its size" : ""}, Delete removes it.`}
										onKeyDown={(event) => onKey(event, item)}
										onFocus={(event) => {
											if (event.target === event.currentTarget) onSelect(item.id);
										}}
										onPointerDown={(event) => beginItem(event, item, "move")}
										{...pointerProps}
										style={place(box)}
										className={cn("absolute cursor-move touch-none outline-(--color-accent) focus-visible:outline-3", isSelected ? "z-10 outline-2" : "hover:outline-1 hover:outline-dashed", mode === "box" && !isSelected && "cursor-crosshair", mode === "path" && "pointer-events-none", item.className)}
									>
										{item.content}
										{isSelected && (
											<button
												type="button"
												aria-label={`Remove ${item.label}`}
												onPointerDown={(event) => event.stopPropagation()}
												onClick={() => onRemove(item.id)}
												className="absolute -right-3 -top-6 flex h-6 w-6 cursor-pointer items-center justify-center rounded-(--radius-full) border border-(--color-border) bg-(--color-background-card) text-(--color-text-primary) shadow-(--shadow-low)"
											>
												<X className="h-3.5 w-3.5" aria-hidden="true" />
											</button>
										)}
										{isSelected && item.resizable && (
											<span
												aria-hidden="true"
												onPointerDown={(event) => beginItem(event, item, "size")}
												{...pointerProps}
												className="absolute -bottom-2.5 -right-2.5 h-5 w-5 cursor-nwse-resize touch-none rounded-(--radius-full) border-2 border-(--color-background-card) bg-(--color-accent)"
											/>
										)}
									</div>
								);
							})}
						{draftBox && <div className={cn("pointer-events-none absolute outline-2 outline-(--color-accent)", draftClass)} style={place(draftBox)} />}
						{size && draftPath.length > 1 && (
							<svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" viewBox={`0 0 ${size.width} ${size.height}`}>
								<polyline points={draftPath.map(({ x, y }) => `${x},${y}`).join(" ")} fill="none" stroke={pen?.color ?? "#d11"} strokeWidth={pen?.width ?? 2} strokeLinecap="round" strokeLinejoin="round" />
							</svg>
						)}
					</div>
				</div>
				{failed && <p className="p-3 text-sm text-(--color-text-secondary)">This page could not be drawn.</p>}
			</ToolPreviewFrame>
			{view.numPages > 1 && (
				<div className="flex items-center justify-center gap-3 text-sm">
					<Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page">
						<ChevronLeft className="h-4 w-4" aria-hidden="true" />
					</Button>
					<span aria-live="polite">
						Page {page} of {view.numPages}
					</span>
					<Button type="button" variant="outline" size="sm" disabled={page >= view.numPages} onClick={() => onPage(page + 1)} aria-label="Next page">
						<ChevronRight className="h-4 w-4" aria-hidden="true" />
					</Button>
				</div>
			)}
		</div>
	);
}
