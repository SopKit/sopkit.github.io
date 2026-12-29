"use client";

import { useCallback, useRef, useState } from "react";
import { Plus, RotateCcw, Scissors, Trash2 } from "lucide-react";
import {
	ToolField,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolModeTabs,
	ToolPanel,
	ToolPreviewFrame,
	ToolSectionTitle,
} from "@/components/tools/shared/design-system";
import { CssOutput } from "@/components/tools/developer/CssOutput";
import { NumberBox } from "@/components/tools/developer/NumberBox";
import { Button } from "@/components/ui/button";
import {
	addPoint,
	CLIP_PRESETS,
	clipPathValue,
	clipProblem,
	DEFAULT_CLIP,
	type ClipSettings,
	type ClipShape,
	type Point,
} from "@/lib/css/clip-path";

const SHAPES = [
	{ value: "polygon", label: "Polygon" },
	{ value: "circle", label: "Circle" },
	{ value: "ellipse", label: "Ellipse" },
	{ value: "inset", label: "Inset" },
];
const RATIOS: Record<string, string> = { "Square 1:1": "1 / 1", "Wide 16:9": "16 / 9", "Tall 3:4": "3 / 4" };
const SELECT =
	"h-11 w-full min-w-0 rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) px-3 text-base text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-(--color-accent) sm:text-sm";
const SIDES = ["Top", "Right", "Bottom", "Left"];

const limit = (value: number, max = 100) => Math.min(max, Math.max(0, Number.isFinite(value) ? value : 0));

interface PercentFieldProps {
	label: string;
	value: number;
	max?: number;
	unit?: string;
	onChange: (value: number) => void;
}

function PercentField({ label, value, max = 100, unit = "%", onChange }: PercentFieldProps) {
	return (
		<ToolField label={`${label} (${unit})`}>
			<NumberBox max={max} value={value} onValue={onChange} />
		</ToolField>
	);
}

export default function CssClipPathTool() {
	const [settings, setSettings] = useState<ClipSettings>(DEFAULT_CLIP);
	const [ratio, setRatio] = useState("Square 1:1");
	const box = useRef<HTMLDivElement>(null);
	const dragging = useRef<number | null>(null);

	const update = useCallback((change: Partial<ClipSettings>) => setSettings((current) => ({ ...current, ...change })), []);
	const movePoint = useCallback((index: number, next: Point) => {
		const tidy: Point = [limit(Math.round(next[0] * 10) / 10), limit(Math.round(next[1] * 10) / 10)];
		setSettings((current) =>
			current.shape === "polygon"
				? { ...current, points: current.points.map((point, at) => (at === index ? tidy : point)) }
				: { ...current, center: tidy },
		);
	}, []);

	const problem = clipProblem(settings);
	const value = clipPathValue(settings);
	const handles: Point[] = settings.shape === "polygon" ? settings.points : settings.shape === "inset" ? [] : [settings.center];

	const dragTo = (event: React.PointerEvent) => {
		if (dragging.current === null || !box.current) return;
		const area = box.current.getBoundingClientRect();
		// Whole percentages while dragging keep the CSS short; the number boxes take decimals.
		movePoint(dragging.current, [
			Math.round(((event.clientX - area.left) / area.width) * 100),
			Math.round(((event.clientY - area.top) / area.height) * 100),
		]);
	};

	const nudge = (event: React.KeyboardEvent, index: number) => {
		const step = event.shiftKey ? 10 : 1;
		const moves: Record<string, Point> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
		const move = moves[event.key];
		if (move) {
			event.preventDefault();
			movePoint(index, [handles[index][0] + move[0], handles[index][1] + move[1]]);
		} else if ((event.key === "Delete" || event.key === "Backspace") && settings.shape === "polygon" && settings.points.length > 3) {
			event.preventDefault();
			update({ points: settings.points.filter((_, at) => at !== index) });
		}
	};

	return (
		<ToolGrid>
			<ToolGridMain>
				<ToolPanel>
					<ToolSectionTitle icon={<Scissors aria-hidden="true" className="h-4 w-4" />} title="Shape" />
					<ToolModeTabs tabs={SHAPES} value={settings.shape} onChange={(shape) => update({ shape: shape as ClipShape })} ariaLabel="Clip shape" />
					<ToolPreviewFrame className="flex justify-center p-6">
						<div
							ref={box}
							className="relative w-full max-w-80 touch-none border border-dashed border-(--color-border-emphasized)"
							style={{ aspectRatio: RATIOS[ratio] }}
							onPointerMove={dragTo}
							onPointerUp={() => {
								dragging.current = null;
							}}
							onPointerCancel={() => {
								dragging.current = null;
							}}
						>
							<div
								role="img"
								aria-label={`Preview of ${value}`}
								className="absolute inset-0"
								style={{ clipPath: problem ? "none" : value, opacity: problem ? 0.25 : 1, background: "linear-gradient(135deg, #2563eb, #9333ea 55%, #f59e0b)" }}
							/>
							{handles.map(([x, y], index) => (
								<button
									key={index}
									type="button"
									aria-label={settings.shape === "polygon" ? `Point ${index + 1}: ${x}% ${y}%. Arrow keys move it, Delete removes it.` : `Center: ${x}% ${y}%. Arrow keys move it.`}
									onPointerDown={(event) => {
										dragging.current = index;
										event.currentTarget.setPointerCapture(event.pointerId);
									}}
									onKeyDown={(event) => nudge(event, index)}
									className="absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none items-center justify-center rounded-(--radius-full) focus-visible:outline-2 focus-visible:outline-(--color-accent) active:cursor-grabbing"
									style={{ left: `${x}%`, top: `${y}%` }}
								>
									<span className="flex h-5 w-5 items-center justify-center rounded-(--radius-full) border-2 border-white bg-black text-[10px] leading-none font-semibold text-white shadow-(--shadow-med)">
										{settings.shape === "polygon" ? index + 1 : ""}
									</span>
								</button>
							))}
						</div>
					</ToolPreviewFrame>
					<ToolField label="Preview box" htmlFor="clip-ratio">
						<select id="clip-ratio" value={ratio} onChange={(event) => setRatio(event.target.value)} className={SELECT}>
							{Object.keys(RATIOS).map((name) => (
								<option key={name}>{name}</option>
							))}
						</select>
					</ToolField>
				</ToolPanel>
				{settings.shape === "polygon" && (
					<ToolPanel>
						<ToolSectionTitle title="Start from a shape" />
						<div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
							{CLIP_PRESETS.map((preset) => (
								<button
									key={preset.name}
									type="button"
									onClick={() => update({ points: preset.points })}
									className="flex min-h-11 flex-col items-center gap-2 rounded-(--radius-container) border border-(--color-border) p-2 text-sm text-(--color-text-primary) hover:bg-(--color-background-muted) focus-visible:outline-2 focus-visible:outline-(--color-accent)"
								>
									<span aria-hidden="true" className="h-10 w-10 bg-(--color-accent)" style={{ clipPath: clipPathValue({ ...DEFAULT_CLIP, points: preset.points }) }} />
									{preset.name}
								</button>
							))}
						</div>
					</ToolPanel>
				)}
			</ToolGridMain>
			<ToolGridSide>
				<ToolPanel>
					<CssOutput label="CSS" code={`clip-path: ${value};`} />
					{problem && (
						<p role="alert" className="text-sm text-(--color-text-error)">
							{problem}
						</p>
					)}
					<CssOutput label="Tailwind class" code={`[clip-path:${value.replace(/, /g, ",").replace(/ /g, "_")}]`} />
				</ToolPanel>
				<ToolPanel>
					<ToolSectionTitle title={settings.shape === "polygon" ? "Points" : "Values"} />
					{settings.shape === "polygon" && (
						<>
							<div className="space-y-2">
								{settings.points.map(([x, y], index) => (
									<div key={index} className="grid grid-cols-[1.5rem_minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-2 text-sm text-(--color-text-primary)">
										<span aria-hidden="true">{index + 1}</span>
										<NumberBox value={x} aria-label={`Point ${index + 1} x in percent`} onValue={(next) => movePoint(index, [next, y])} />
										<NumberBox value={y} aria-label={`Point ${index + 1} y in percent`} onValue={(next) => movePoint(index, [x, next])} />
										<Button type="button" variant="ghost" size="icon" disabled={settings.points.length <= 3} aria-label={`Remove point ${index + 1}`} onClick={() => update({ points: settings.points.filter((_, at) => at !== index) })}>
											<Trash2 aria-hidden="true" className="h-4 w-4" />
										</Button>
									</div>
								))}
							</div>
							<Button type="button" variant="outline" className="mr-2" disabled={settings.points.length >= 40} onClick={() => update({ points: addPoint(settings.points) })}>
								<Plus aria-hidden="true" className="h-4 w-4" />
								Add point
							</Button>
						</>
					)}
					{settings.shape === "circle" && <PercentField label="Radius" value={settings.radius} max={150} onChange={(radius) => update({ radius })} />}
					{settings.shape === "ellipse" && (
						<div className="grid grid-cols-2 gap-3">
							<PercentField label="Radius x" value={settings.radii[0]} max={150} onChange={(x) => update({ radii: [x, settings.radii[1]] })} />
							<PercentField label="Radius y" value={settings.radii[1]} max={150} onChange={(y) => update({ radii: [settings.radii[0], y] })} />
						</div>
					)}
					{(settings.shape === "circle" || settings.shape === "ellipse") && (
						<div className="grid grid-cols-2 gap-3">
							<PercentField label="Center x" value={settings.center[0]} onChange={(x) => update({ center: [x, settings.center[1]] })} />
							<PercentField label="Center y" value={settings.center[1]} onChange={(y) => update({ center: [settings.center[0], y] })} />
						</div>
					)}
					{settings.shape === "inset" && (
						<div className="grid grid-cols-2 gap-3">
							{SIDES.map((side, index) => (
								<PercentField key={side} label={side} value={settings.inset[index]} onChange={(next) => update({ inset: settings.inset.map((old, at) => (at === index ? next : old)) as ClipSettings["inset"] })} />
							))}
							<PercentField label="Corner radius" unit="px" max={500} value={settings.round} onChange={(round) => update({ round })} />
						</div>
					)}
					<Button
						type="button"
						variant="outline"
						onClick={() => {
							setSettings({ ...DEFAULT_CLIP, shape: settings.shape });
							setRatio("Square 1:1");
						}}
					>
						<RotateCcw aria-hidden="true" className="h-4 w-4" />
						Reset shape
					</Button>
				</ToolPanel>
			</ToolGridSide>
		</ToolGrid>
	);
}
