"use client";

import { Download, Eraser, PaintBucket, Pencil, Pipette, Redo2, Trash2, Undo2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { trackToolAction } from "@/lib/analytics";
import { emptyGrid, fillArea, isInside, lineBetween, paint, type PixelGrid, resizeGrid, type Spot, spotAt } from "@/lib/image/pixel-grid";
import { saveBlob } from "@/lib/image/print-render";
import ChoiceField from "../video/ChoiceField";

const TOOL_ID = "pixel-art-maker";
const SIDES = ["8", "16", "24", "32", "48", "64"].map((side) => [side, `${side} × ${side}`] as const);
const SCALES = [1, 4, 8, 16, 32];
const MAX_UNDO = 100;
const PALETTE = [
	["#000000", "Black"],
	["#5f574f", "Dark grey"],
	["#c2c3c7", "Light grey"],
	["#ffffff", "White"],
	["#7e2553", "Plum"],
	["#d62839", "Red"],
	["#f77f00", "Orange"],
	["#ffd23f", "Yellow"],
	["#0b6e4f", "Dark green"],
	["#4cb944", "Green"],
	["#1d3f8f", "Navy"],
	["#29adff", "Sky blue"],
	["#83769c", "Lavender"],
	["#ff77a8", "Pink"],
	["#8d5524", "Brown"],
	["#ffccaa", "Peach"],
] as const;

type Pen = "pencil" | "eraser" | "fill" | "pick";
const PENS = [
	["pencil", "Pencil", Pencil],
	["eraser", "Eraser", Eraser],
	["fill", "Fill", PaintBucket],
	["pick", "Pick colour", Pipette],
] as const;

/** Drawing surface in pixels, scaled to the page with CSS. 768 divides evenly by every canvas size. */
const VIEW = 768;

export default function PixelArtMaker() {
	const [grid, setGrid] = useState<PixelGrid>(() => emptyGrid(16));
	const [past, setPast] = useState<PixelGrid[]>([]);
	const [future, setFuture] = useState<PixelGrid[]>([]);
	const [pen, setPen] = useState<Pen>("pencil");
	const [color, setColor] = useState<string>("#1d3f8f");
	const [lines, setLines] = useState(true);
	const [scale, setScale] = useState("16");
	const [cursor, setCursor] = useState<Spot | null>(null);
	const [message, setMessage] = useState("");
	const view = useRef<HTMLCanvasElement>(null);
	const last = useRef<Spot | null>(null);

	useEffect(() => {
		const canvas = view.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx) return;
		const cell = VIEW / grid.side;
		ctx.clearRect(0, 0, VIEW, VIEW);
		grid.cells.forEach((value, i) => {
			if (!value) return;
			ctx.fillStyle = value;
			ctx.fillRect((i % grid.side) * cell, Math.floor(i / grid.side) * cell, cell, cell);
		});
		if (lines) {
			ctx.fillStyle = "rgba(128,128,128,0.45)";
			for (let i = 1; i < grid.side; i++) {
				ctx.fillRect(i * cell - 0.5, 0, 1, VIEW);
				ctx.fillRect(0, i * cell - 0.5, VIEW, 1);
			}
		}
		if (cursor) {
			ctx.strokeStyle = "#ffffff";
			ctx.lineWidth = 6;
			ctx.strokeRect(cursor.x * cell + 3, cursor.y * cell + 3, cell - 6, cell - 6);
			ctx.strokeStyle = "#000000";
			ctx.lineWidth = 2;
			ctx.strokeRect(cursor.x * cell + 3, cursor.y * cell + 3, cell - 6, cell - 6);
		}
	}, [grid, lines, cursor]);

	const remember = () => {
		setPast((old) => [...old, grid].slice(-MAX_UNDO));
		setFuture([]);
	};

	/** Uses the current pen on one cell. Returns true when the pen keeps drawing while it moves. */
	const applyPen = (spot: Spot): boolean => {
		if (!isInside(grid, spot)) return false;
		if (pen === "pick") {
			const found = grid.cells[spot.y * grid.side + spot.x];
			if (found) {
				setColor(found);
				setPen("pencil");
			} else setMessage("That cell is see-through, so there is no colour to pick.");
			return false;
		}
		remember();
		if (pen === "fill") {
			setGrid(fillArea(grid, spot, color));
			return false;
		}
		setGrid(paint(grid, [spot], pen === "eraser" ? null : color));
		return true;
	};

	const undo = () => {
		const before = past[past.length - 1];
		if (!before) return;
		setPast(past.slice(0, -1));
		setFuture([grid, ...future]);
		setGrid(before);
	};
	const redo = () => {
		const [next, ...rest] = future;
		if (!next) return;
		setFuture(rest);
		setPast([...past, grid]);
		setGrid(next);
	};

	const spotOf = (event: React.PointerEvent<HTMLCanvasElement>) => spotAt({ x: event.clientX, y: event.clientY }, event.currentTarget.getBoundingClientRect(), grid.side);

	const onKeyDown = (event: React.KeyboardEvent) => {
		const key = event.key.toLowerCase();
		if ((event.ctrlKey || event.metaKey) && (key === "z" || key === "y")) {
			event.preventDefault();
			if (key === "y" || event.shiftKey) redo();
			else undo();
			return;
		}
		const at = cursor ?? { x: 0, y: 0 };
		const moves: Record<string, Spot> = { arrowleft: { x: -1, y: 0 }, arrowright: { x: 1, y: 0 }, arrowup: { x: 0, y: -1 }, arrowdown: { x: 0, y: 1 } };
		if (moves[key]) {
			event.preventDefault();
			const next = { x: at.x + moves[key].x, y: at.y + moves[key].y };
			if (!isInside(grid, next)) return;
			setCursor(next);
			setMessage(`Column ${next.x + 1}, row ${next.y + 1}, ${grid.cells[next.y * grid.side + next.x] ?? "empty"}`);
		} else if (key === " " || key === "enter") {
			event.preventDefault();
			applyPen(at);
		}
	};

	const save = () => {
		const size = grid.side * Number(scale);
		const canvas = document.createElement("canvas");
		canvas.width = size;
		canvas.height = size;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		grid.cells.forEach((value, i) => {
			if (!value) return;
			ctx.fillStyle = value;
			ctx.fillRect((i % grid.side) * Number(scale), Math.floor(i / grid.side) * Number(scale), Number(scale), Number(scale));
		});
		canvas.toBlob((blob) => {
			if (blob) saveBlob(blob, `pixel-art-${size}x${size}.png`);
			trackToolAction(TOOL_ID, "download");
		}, "image/png");
	};

	const isEmpty = grid.cells.every((cell) => cell === null);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<div role="toolbar" aria-label="Drawing tools" className="flex flex-wrap gap-2">
							{PENS.map(([id, label, Icon]) => (
								<Button key={id} type="button" size="sm" variant={pen === id ? "default" : "outline"} aria-pressed={pen === id} onClick={() => setPen(id)}>
									<Icon aria-hidden="true" className="h-4 w-4" />
									{label}
								</Button>
							))}
						</div>
						<canvas
							ref={view}
							width={VIEW}
							height={VIEW}
							tabIndex={0}
							role="application"
							aria-label={`Pixel canvas, ${grid.side} by ${grid.side}. Arrow keys move, Space draws.`}
							onKeyDown={onKeyDown}
							onBlur={() => setCursor(null)}
							onContextMenu={(event) => event.preventDefault()}
							onPointerDown={(event) => {
								if (event.button !== 0) return;
								event.currentTarget.setPointerCapture(event.pointerId);
								setCursor(null);
								const spot = spotOf(event);
								last.current = applyPen(spot) ? spot : null;
							}}
							onPointerMove={(event) => {
								if (!last.current) return;
								const spot = spotOf(event);
								if (spot.x === last.current.x && spot.y === last.current.y) return;
								const stroke = lineBetween(last.current, spot);
								last.current = spot;
								setGrid((old) => paint(old, stroke, pen === "eraser" ? null : color));
							}}
							onPointerUp={() => {
								last.current = null;
							}}
							onPointerCancel={() => {
								last.current = null;
							}}
							className="sopkit-checker block aspect-square h-auto w-full cursor-crosshair touch-none rounded-(--radius-element) border border-(--color-border-emphasized) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)"
						/>
						<div className="flex flex-wrap gap-2">
							<Button type="button" size="sm" variant="outline" disabled={past.length === 0} onClick={undo}>
								<Undo2 aria-hidden="true" className="h-4 w-4" />
								Undo
							</Button>
							<Button type="button" size="sm" variant="outline" disabled={future.length === 0} onClick={redo}>
								<Redo2 aria-hidden="true" className="h-4 w-4" />
								Redo
							</Button>
							<Button
								type="button"
								size="sm"
								variant="outline"
								disabled={isEmpty}
								onClick={() => {
									remember();
									setGrid(emptyGrid(grid.side));
								}}
							>
								<Trash2 aria-hidden="true" className="h-4 w-4" />
								Clear
							</Button>
						</div>
						<div role="status" className="sr-only">
							{message}
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Colour" />
						<div className="grid grid-cols-8 gap-2">
							{PALETTE.map(([value, name]) => (
								<button
									key={value}
									type="button"
									aria-label={name}
									aria-pressed={color === value}
									onClick={() => {
										setColor(value);
										if (pen === "eraser" || pen === "pick") setPen("pencil");
									}}
									className={`aspect-square rounded-(--radius-element) border border-(--color-border-emphasized) ${color === value ? "outline-3 outline-offset-1 outline-(--color-accent)" : ""}`}
									style={{ background: value }}
								/>
							))}
						</div>
						<ToolField label="Any colour" htmlFor="pixel-color">
							<Input id="pixel-color" type="color" value={color} onChange={(event) => setColor(event.target.value)} className="h-11 w-20 cursor-pointer p-1" />
						</ToolField>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Canvas and export" />
						<ChoiceField
							id="pixel-side"
							label="Canvas size"
							hint="The drawing stays in the middle. A smaller canvas cuts off the outside; Undo brings it back."
							value={String(grid.side)}
							onChange={(side) => {
								remember();
								setGrid(resizeGrid(grid, Number(side)));
							}}
							options={SIDES}
						/>
						<div className="flex items-center justify-between gap-3">
							<Label htmlFor="pixel-lines">Grid lines</Label>
							<Switch id="pixel-lines" checked={lines} onCheckedChange={setLines} />
						</div>
						<ChoiceField
							id="pixel-scale"
							label="PNG size"
							hint="Empty cells are transparent and the grid lines are left out."
							value={scale}
							onChange={setScale}
							options={SCALES.map((times) => [String(times), `${grid.side * times} × ${grid.side * times} px (${times}x)`] as const)}
						/>
						<Button type="button" disabled={isEmpty} onClick={save}>
							<Download aria-hidden="true" className="h-4 w-4" />
							Download PNG
						</Button>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
