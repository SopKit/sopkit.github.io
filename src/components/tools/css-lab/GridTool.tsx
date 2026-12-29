"use client";

import { useState } from "react";
import { Plus, RotateCcw, X } from "lucide-react";
import { CssOutput } from "@/components/tools/developer/CssOutput";
import { NumberBox } from "@/components/tools/developer/NumberBox";
import { ToolModeTabs, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import {
	areaBetween,
	areaName,
	cardGrid,
	clipAreas,
	GRID_PRESETS,
	GRID_START,
	gridCss,
	gridMarkup,
	gridNotes,
	hasOverlap,
	hasSize,
	track,
	TRACK_UNITS,
	trackList,
	type Area,
	type GridLayout,
	type Track,
	type TrackUnit,
} from "@/lib/css/lab/grid";
import { px } from "@/lib/css/lab/core";
import { cn } from "@/lib/utils";
import { CssLab, LabNotes } from "./CssLab";
import { RangeInput } from "./fields";

const BOX =
	"h-10 min-w-0 rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) px-2 text-base text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-(--color-accent) sm:text-sm";
const MODES = [
	{ value: "layout", label: "Page layout" },
	{ value: "cards", label: "Cards and columns" },
];
const MAX_TRACKS = 12;
const START_SIZE: Record<TrackUnit, number> = { fr: 1, px: 160, "%": 25, auto: 0, "min-content": 0, "max-content": 0 };
const LIMIT: Record<TrackUnit, number> = { fr: 100, px: 4000, "%": 100, auto: 0, "min-content": 0, "max-content": 0 };

interface Cell {
	row: number;
	column: number;
}

function TrackEditor({ title, item, tracks, onChange }: { title: string; item: string; tracks: Track[]; onChange: (tracks: Track[]) => void }) {
	const change = (index: number, next: Track) => onChange(tracks.map((current, at) => (at === index ? next : current)));
	return (
		<fieldset className="min-w-0 space-y-2">
			<legend className="mb-2 text-sm font-medium text-(--color-text-primary)">{title}</legend>
			{tracks.map(({ size, unit }, index) => {
				const name = `${item} ${index + 1}`;
				return (
					// A track is only its place in the list.
					<div key={index} className="flex items-center gap-1.5">
						<span className="w-4 shrink-0 text-sm text-(--color-text-secondary) tabular-nums">{index + 1}</span>
						{hasSize(unit) && (
							<NumberBox
								value={size}
								min={unit === "fr" ? 0.1 : 1}
								max={LIMIT[unit]}
								step={unit === "fr" ? 0.5 : 1}
								onValue={(next) => change(index, track(next, unit))}
								aria-label={`${name} size`}
								className={`${BOX} w-16 shrink-0`}
							/>
						)}
						<select value={unit} aria-label={`${name} unit`} onChange={(event) => change(index, track(START_SIZE[event.target.value as TrackUnit], event.target.value as TrackUnit))} className={`${BOX} flex-1 px-1`}>
							{TRACK_UNITS.map((option) => (
								<option key={option} value={option}>
									{option}
								</option>
							))}
						</select>
						<Button type="button" variant="ghost" size="icon" disabled={tracks.length === 1} aria-label={`Remove ${name.toLowerCase()}`} onClick={() => onChange(tracks.filter((_, at) => at !== index))}>
							<X aria-hidden="true" className="h-4 w-4" />
						</Button>
					</div>
				);
			})}
			<Button type="button" variant="outline" size="sm" disabled={tracks.length >= MAX_TRACKS} onClick={() => onChange([...tracks, tracks[tracks.length - 1]])}>
				<Plus aria-hidden="true" className="h-4 w-4" />
				Add {item.toLowerCase()}
			</Button>
		</fieldset>
	);
}

/** Name box that keeps what is typed and settles on a valid CSS name when left. */
function NameBox({ value, taken, onName }: { value: string; taken: string[]; onName: (name: string) => void }) {
	const [draft, setDraft] = useState<string | null>(null);
	return (
		<input
			type="text"
			value={draft ?? value}
			maxLength={30}
			spellCheck={false}
			autoComplete="off"
			aria-label={`Name of area ${value}`}
			onChange={(event) => setDraft(event.target.value)}
			onKeyDown={(event) => {
				if (event.key === "Enter") event.currentTarget.blur();
			}}
			onBlur={() => {
				if (draft !== null) onName(areaName(draft, taken));
				setDraft(null);
			}}
			className={`${BOX} w-full`}
		/>
	);
}

function LayoutEditor() {
	const [layout, setLayout] = useState<GridLayout>(GRID_START);
	/** First corner, chosen by click or key and waiting for the second. */
	const [corner, setCorner] = useState<Cell | null>(null);
	const [hover, setHover] = useState<Cell | null>(null);
	/** Where the mouse button went down. */
	const [dragFrom, setDragFrom] = useState<Cell | null>(null);
	const { columns, rows, areas } = layout;

	const update = (change: Partial<GridLayout>) =>
		setLayout((current) => {
			const next = { ...current, ...change };
			return { ...next, areas: clipAreas(next.areas, next.columns.length, next.rows.length) };
		});
	const changeArea = (index: number, change: Partial<Area>) => update({ areas: areas.map((item, at) => (at === index ? { ...item, ...change } : item)) });

	const finish = (from: Cell, to: Cell) => {
		const name = areaName(`area-${areas.length + 1}`, areas.map((item) => item.name));
		update({ areas: [...areas, areaBetween(name, from, to)] });
		setCorner(null);
		setHover(null);
	};
	const pick = (cell: Cell) => {
		if (corner) finish(corner, cell);
		else setCorner(cell);
	};
	const start = corner ?? dragFrom;
	const chosen = start && areaBetween("", start, hover ?? start);
	const isChosen = ({ row, column }: Cell) => chosen !== null && row >= chosen.row && row < chosen.rowEnd && column >= chosen.column && column < chosen.columnEnd;

	const css = gridCss(layout);
	const forced = layout.output === "names" && hasOverlap(areas);

	return (
		<div className="grid grid-cols-1 gap-6 md:grid-cols-12">
			<div className="min-w-0 md:col-span-12">
				<ToolPanel>
					<div className="space-y-0.5">
						<ToolSectionTitle title="Your grid" />
						<p role="status" className="text-sm text-(--color-text-secondary)">
							{corner
								? `Row ${corner.row}, column ${corner.column} is the first corner. Pick the opposite one, or press Escape.`
								: "To add an area, drag over cells with the mouse, or pick one corner and then the opposite one."}
						</p>
					</div>
					<div
						role="group"
						aria-label="Grid cells"
						onPointerLeave={() => {
							setHover(null);
							setDragFrom(null);
						}}
						onPointerUp={() => setDragFrom(null)}
						onKeyDown={(event) => {
							if (event.key === "Escape") setCorner(null);
						}}
						className="overflow-x-auto rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted)"
					>
						<div
							data-testid="grid-preview"
							className="grid"
							style={{
								gridTemplateColumns: trackList(columns, layout.shrink),
								gridTemplateRows: trackList(rows, false),
								gap: `${px(layout.rowGap)} ${px(layout.columnGap)}`,
								minHeight: layout.height > 0 ? layout.height : undefined,
							}}
						>
							{rows.flatMap((_, rowIndex) =>
								columns.map((_, columnIndex) => {
									const cell = { row: rowIndex + 1, column: columnIndex + 1 };
									return (
										<button
											key={`${cell.row}-${cell.column}`}
											type="button"
											aria-label={`Row ${cell.row}, column ${cell.column}${corner ? ", choose as opposite corner" : ""}`}
											aria-pressed={isChosen(cell)}
											onClick={() => pick(cell)}
											onFocus={() => corner && setHover(cell)}
											onPointerDown={(event) => {
												if (event.pointerType === "mouse" && event.button === 0 && !corner) setDragFrom(cell);
											}}
											onPointerEnter={() => (corner || dragFrom) && setHover(cell)}
											onPointerUp={() => {
												if (dragFrom && (dragFrom.row !== cell.row || dragFrom.column !== cell.column)) finish(dragFrom, cell);
											}}
											className={cn(
												"min-h-11 min-w-0 cursor-crosshair border border-dashed border-(--color-border-emphasized) select-none focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-(--color-accent)",
												isChosen(cell) ? "bg-(--color-accent)/30" : "hover:bg-(--color-accent)/15",
											)}
											style={{ gridArea: `${cell.row} / ${cell.column}` }}
										/>
									);
								}),
							)}
							{areas.map((item, index) => (
								<div
									key={item.name}
									data-area={item.name}
									className="pointer-events-none z-10 flex min-w-0 items-center justify-center overflow-hidden rounded-(--radius-element) border-2 p-2 text-center text-sm font-semibold break-words text-(--color-text-primary)"
									style={{
										gridArea: `${item.row} / ${item.column} / ${item.rowEnd} / ${item.columnEnd}`,
										borderColor: `hsl(${(index * 67 + 220) % 360} 60% 50%)`,
										backgroundColor: `hsl(${(index * 67 + 220) % 360} 80% 60% / 0.22)`,
									}}
								>
									{item.name}
								</div>
							))}
						</div>
					</div>
					<div role="group" aria-label="Examples to start from" className="flex flex-wrap gap-2">
						{GRID_PRESETS.map((preset) => (
							<Button
								key={preset.name}
								type="button"
								variant="outline"
								size="sm"
								onClick={() => {
									setLayout(preset.layout);
									setCorner(null);
								}}
							>
								{preset.name}
							</Button>
						))}
					</div>
					<LabNotes notes={gridNotes(layout)} />
				</ToolPanel>
			</div>

			<div className="min-w-0 md:col-span-7">
				<ToolPanel>
					<ToolSectionTitle title="Columns, rows and gaps" />
					<div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
						<TrackEditor title="Columns" item="Column" tracks={columns} onChange={(next) => update({ columns: next })} />
						<TrackEditor title="Rows" item="Row" tracks={rows} onChange={(next) => update({ rows: next })} />
						<RangeInput field={{ label: "Column gap", min: 0, max: 80, unit: "px" }} value={layout.columnGap} onChange={(columnGap) => update({ columnGap })} />
						<RangeInput field={{ label: "Row gap", min: 0, max: 80, unit: "px" }} value={layout.rowGap} onChange={(rowGap) => update({ rowGap })} />
						<RangeInput field={{ label: "min-height (0 = none)", min: 0, max: 1000, step: 10, unit: "px" }} value={layout.height} onChange={(height) => update({ height })} />
						<label className="flex min-h-10 items-center gap-2 text-sm font-medium text-(--color-text-primary)">
							<input type="checkbox" checked={layout.shrink} onChange={(event) => update({ shrink: event.target.checked })} className="h-4 w-4 accent-(--color-accent)" />
							Stop long content from widening fr columns
						</label>
					</div>
					<ToolSectionTitle title="Areas" />
					{areas.length === 0 && <p className="text-sm text-(--color-text-secondary)">None yet. Pick two cells in the grid above.</p>}
					<ul className="space-y-3">
						{areas.map((item, index) => (
							<li key={index} className="space-y-2 rounded-(--radius-container) border border-(--color-border) p-3">
								<div className="flex items-center gap-2">
									<NameBox value={item.name} taken={areas.filter((_, at) => at !== index).map((other) => other.name)} onName={(name) => changeArea(index, { name })} />
									<Button type="button" variant="ghost" size="icon" aria-label={`Remove area ${item.name}`} onClick={() => update({ areas: areas.filter((_, at) => at !== index) })}>
										<X aria-hidden="true" className="h-4 w-4" />
									</Button>
								</div>
								<div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
									{(
										[
											["Column from", item.column, columns.length, (value: number) => ({ column: value, columnEnd: Math.max(value + 1, item.columnEnd) })],
											["Column to", item.columnEnd - 1, columns.length, (value: number) => ({ columnEnd: value + 1, column: Math.min(value, item.column) })],
											["Row from", item.row, rows.length, (value: number) => ({ row: value, rowEnd: Math.max(value + 1, item.rowEnd) })],
											["Row to", item.rowEnd - 1, rows.length, (value: number) => ({ rowEnd: value + 1, row: Math.min(value, item.row) })],
										] as const
									).map(([label, value, max, make]) => (
										<label key={label} className="min-w-0 space-y-1 text-xs text-(--color-text-secondary)">
											<span className="block">{label}</span>
											<NumberBox value={value} min={1} max={max} onValue={(next) => changeArea(index, make(Math.round(next)))} className={`${BOX} w-full`} />
										</label>
									))}
								</div>
							</li>
						))}
					</ul>
					<div className="flex flex-wrap gap-2 border-t border-(--color-border) pt-4">
						<Button
							type="button"
							variant="outline"
							onClick={() => {
								setLayout(GRID_START);
								setCorner(null);
							}}
						>
							<RotateCcw aria-hidden="true" className="h-4 w-4" />
							Reset
						</Button>
					</div>
				</ToolPanel>
			</div>

			<div className="min-w-0 md:col-span-5">
				<ToolPanel>
					<label className="block space-y-1 text-sm font-medium text-(--color-text-primary)">
						<span className="block">Place the areas by</span>
						<select value={forced ? "lines" : layout.output} disabled={forced} onChange={(event) => update({ output: event.target.value as GridLayout["output"] })} className={`${BOX} w-full`}>
							<option value="names">Name (grid-template-areas)</option>
							<option value="lines">Line numbers (grid-area)</option>
						</select>
					</label>
					<CssOutput label="CSS" code={css} />
					<CssOutput label="HTML" code={gridMarkup(areas)} />
				</ToolPanel>
			</div>
		</div>
	);
}

export function GridTool() {
	const [mode, setMode] = useState("layout");
	return (
		<div className="space-y-6">
			<ToolModeTabs tabs={MODES} value={mode} onChange={setMode} ariaLabel="What to build" />
			{mode === "layout" ? <LayoutEditor /> : <CssLab definition={cardGrid} />}
		</div>
	);
}
