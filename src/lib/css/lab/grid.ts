import { num, px, round, rule, sheet, str, type LabDefinition, type LabNote } from "./core";

export const TRACK_UNITS = ["fr", "px", "%", "auto", "min-content", "max-content"] as const;
export type TrackUnit = (typeof TRACK_UNITS)[number];

export interface Track {
	size: number;
	unit: TrackUnit;
}

/** A named rectangle. Lines are counted from 1; the last line is one past the last track. */
export interface Area {
	name: string;
	column: number;
	row: number;
	columnEnd: number;
	rowEnd: number;
}

export interface GridLayout {
	columns: Track[];
	rows: Track[];
	columnGap: number;
	rowGap: number;
	height: number;
	areas: Area[];
	/** Write fr tracks as minmax(0, 1fr), so wide content cannot push them open. */
	shrink: boolean;
	output: "names" | "lines";
}

export const track = (size: number, unit: TrackUnit): Track => ({ size, unit });
export const hasSize = (unit: TrackUnit) => unit === "fr" || unit === "px" || unit === "%";
const area = (name: string, row: number, column: number, rowEnd = row + 1, columnEnd = column + 1): Area => ({ name, row, column, rowEnd, columnEnd });

export function trackText({ size, unit }: Track, shrink: boolean) {
	if (!hasSize(unit)) return unit;
	const length = `${round(size)}${unit}`;
	return unit === "fr" && shrink ? `minmax(0, ${length})` : length;
}

/** Track list with runs of equal tracks written as repeat(). */
export function trackList(tracks: Track[], shrink: boolean) {
	const runs: { text: string; count: number }[] = [];
	for (const item of tracks) {
		const text = trackText(item, shrink);
		const last = runs[runs.length - 1];
		if (last?.text === text) last.count++;
		else runs.push({ text, count: 1 });
	}
	return runs.map(({ text, count }) => (count > 1 ? `repeat(${count}, ${text})` : text)).join(" ");
}

/** Words CSS keeps for itself in grid-area. */
const RESERVED = new Set(["auto", "span", "none", "inherit", "initial", "unset", "revert", "revert-layer", "default", "layout"]);

/** A name that works as a class and as a grid area. */
export function areaName(text: string, taken: string[] = []) {
	let name = text
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9_-]+/g, "-")
		.replace(/^-+|-+$/g, "");
	if (name === "") name = "area";
	if (/^\d/.test(name) || RESERVED.has(name)) name = `area-${name}`;
	if (!taken.includes(name)) return name;
	let count = 2;
	while (taken.includes(`${name}-${count}`)) count++;
	return `${name}-${count}`;
}

export const overlaps = (a: Area, b: Area) => a.column < b.columnEnd && b.column < a.columnEnd && a.row < b.rowEnd && b.row < a.rowEnd;

export const hasOverlap = (areas: Area[]) => areas.some((one, index) => areas.slice(index + 1).some((other) => overlaps(one, other)));

/** The rectangle between two cells, in whichever order they were picked. */
export function areaBetween(name: string, a: { row: number; column: number }, b: { row: number; column: number }): Area {
	return {
		name,
		row: Math.min(a.row, b.row),
		column: Math.min(a.column, b.column),
		rowEnd: Math.max(a.row, b.row) + 1,
		columnEnd: Math.max(a.column, b.column) + 1,
	};
}

/** Cuts areas to the grid and drops those with nothing left, for when a column or row is removed. */
export function clipAreas(areas: Area[], columns: number, rows: number) {
	return areas
		.map((item) => ({ ...item, columnEnd: Math.min(item.columnEnd, columns + 1), rowEnd: Math.min(item.rowEnd, rows + 1) }))
		.filter((item) => item.column < item.columnEnd && item.row < item.rowEnd);
}

export function areaRows({ columns, rows, areas }: GridLayout) {
	const names = rows.map((_, row) =>
		columns.map((_, column) => areas.find((item) => row + 1 >= item.row && row + 1 < item.rowEnd && column + 1 >= item.column && column + 1 < item.columnEnd)?.name ?? "."),
	);
	const widths = columns.map((_, column) => Math.max(...names.map((row) => row[column].length)));
	return names.map((row) => `"${row.map((name, column) => name.padEnd(widths[column])).join(" ").trimEnd()}"`);
}

const TAGS: Record<string, string> = { header: "header", footer: "footer", main: "main", content: "main", nav: "nav", sidebar: "aside", aside: "aside" };

const inReadingOrder = (areas: Area[]) => [...areas].sort((a, b) => a.row - b.row || a.column - b.column);

export function gridMarkup(areas: Area[]) {
	let hasMain = false;
	const items = inReadingOrder(areas).map(({ name }) => {
		let tag = TAGS[name] ?? "div";
		// A page has one main element.
		if (tag === "main" && hasMain) tag = "div";
		if (tag === "main") hasMain = true;
		return `  <${tag} class="${name}">${name}</${tag}>`;
	});
	return `<div class="layout">\n${items.join("\n")}\n</div>`;
}

export function gridCss(layout: GridLayout) {
	const { columns, rows, columnGap, rowGap, height, areas, shrink } = layout;
	const named = layout.output === "names" && areas.length > 0 && !hasOverlap(areas);
	return sheet(
		rule(".layout", {
			display: "grid",
			"grid-template-columns": trackList(columns, shrink),
			"grid-template-rows": trackList(rows, false),
			"grid-template-areas": named && `\n    ${areaRows(layout).join("\n    ")}`,
			gap: (rowGap > 0 || columnGap > 0) && (rowGap === columnGap ? px(rowGap) : `${px(rowGap)} ${px(columnGap)}`),
			"min-height": height > 0 && px(height),
		}).replace(": \n", ":\n"),
		...inReadingOrder(areas).map((item) => rule(`.layout > .${item.name}`, { "grid-area": named ? item.name : `${item.row} / ${item.column} / ${item.rowEnd} / ${item.columnEnd}` })),
	);
}

export function gridNotes(layout: GridLayout): LabNote[] {
	const notes: LabNote[] = [];
	const { areas, columns, rows, columnGap, height } = layout;
	if (hasOverlap(areas)) {
		notes.push({ tone: "warn", text: "Two areas overlap. That works, and the later one in the HTML lies on top, but named areas cannot describe it, so the code uses line numbers." });
	}
	const percent = columns.filter(({ unit }) => unit === "%").reduce((sum, { size }) => sum + size, 0);
	if (percent + (columnGap > 0 && columns.length > 1 ? 0.01 : 0) > 100)
		notes.push({ tone: "warn", text: `The columns take ${round(percent)}% and the gaps come on top, so the grid is wider than its box. Use fr, which shares out what is left after the gaps.` });
	if (rows.some(({ unit }) => unit === "fr") && height === 0)
		notes.push({ tone: "info", text: "fr rows share out free height, and there is none without a height. Set min-height to stretch them." });
	const covered = areas.reduce((sum, item) => sum + (item.columnEnd - item.column) * (item.rowEnd - item.row), 0);
	if (areas.length === 0) notes.push({ tone: "info", text: "No areas yet. Pick a cell in the grid, then the cell in the opposite corner." });
	else if (!hasOverlap(areas) && covered < columns.length * rows.length) notes.push({ tone: "info", text: "Some cells are empty. They keep their space and show as a dot in grid-template-areas." });
	return notes;
}

export const GRID_START: GridLayout = {
	columns: [track(200, "px"), track(1, "fr")],
	rows: [track(0, "auto"), track(1, "fr"), track(0, "auto")],
	columnGap: 16,
	rowGap: 16,
	height: 360,
	areas: [area("header", 1, 1, 2, 3), area("sidebar", 2, 1), area("main", 2, 2), area("footer", 3, 1, 4, 3)],
	shrink: true,
	output: "names",
};

export const GRID_PRESETS: { name: string; layout: GridLayout }[] = [
	{ name: "Page with sidebar", layout: GRID_START },
	{
		name: "Three columns",
		layout: {
			...GRID_START,
			columns: [track(160, "px"), track(1, "fr"), track(160, "px")],
			areas: [area("header", 1, 1, 2, 4), area("nav", 2, 1), area("main", 2, 2), area("aside", 2, 3), area("footer", 3, 1, 4, 4)],
		},
	},
	{
		name: "Dashboard",
		layout: {
			...GRID_START,
			columns: Array.from({ length: 4 }, () => track(1, "fr")),
			rows: [track(90, "px"), track(1, "fr"), track(1, "fr")],
			areas: [area("users", 1, 1), area("sales", 1, 2), area("orders", 1, 3), area("errors", 1, 4), area("chart", 2, 1, 4, 4), area("activity", 2, 4, 4, 5)],
		},
	},
	{
		name: "Photo mosaic",
		layout: {
			...GRID_START,
			columns: Array.from({ length: 4 }, () => track(1, "fr")),
			rows: Array.from({ length: 3 }, () => track(120, "px")),
			columnGap: 8,
			rowGap: 8,
			height: 0,
			areas: [area("large", 1, 1, 3, 3), area("top", 1, 3, 2, 5), area("left", 2, 3), area("right", 2, 4), area("wide", 3, 1, 4, 4), area("small", 3, 4)],
		},
	},
	{
		name: "Empty 3 × 3",
		layout: { ...GRID_START, columns: Array.from({ length: 3 }, () => track(1, "fr")), rows: Array.from({ length: 3 }, () => track(1, "fr")), areas: [], output: "lines" },
	},
];

const options = (...values: string[]) => values.map((value) => ({ value, label: value }));

/** Repeated items without places of their own: galleries, card lists, even columns. */
export const cardGrid: LabDefinition = {
	id: "css-grid-generator",
	title: "CSS grid of cards",
	wide: true,
	fields: [
		{
			kind: "choice",
			name: "fit",
			label: "Columns",
			options: [
				{ value: "auto-fit", label: "As many as fit (auto-fit)" },
				{ value: "auto-fill", label: "Fit, keep empty ones (auto-fill)" },
				{ value: "fixed", label: "A fixed number" },
			],
		},
		{ kind: "range", name: "min", label: "Smallest card width", min: 80, max: 500, step: 10, unit: "px", when: (values) => values.fit !== "fixed" },
		{ kind: "range", name: "columns", label: "Number of columns", min: 1, max: 12, when: (values) => values.fit === "fixed" },
		{ kind: "range", name: "gap", label: "gap", min: 0, max: 80, unit: "px" },
		{ kind: "choice", name: "flow", label: "grid-auto-flow", options: options("row", "row dense", "column"), when: (values) => values.fit === "fixed" },
		{ kind: "range", name: "rows", label: "Number of rows", min: 1, max: 8, when: (values) => values.fit === "fixed" && values.flow === "column" },
		{ kind: "choice", name: "align", label: "align-items", options: options("stretch", "start", "center", "end", "baseline") },
		{ kind: "range", name: "items", label: "Number of items", min: 1, max: 24, group: "preview" },
		{ kind: "toggle", name: "uneven", label: "Items with different content", group: "preview" },
	],
	defaults: { fit: "auto-fit", min: 160, columns: 3, gap: 16, flow: "row", rows: 2, align: "stretch", items: 6, uneven: true },
	presets: [
		{ name: "Cards that wrap", values: {} },
		{ name: "Three equal columns", values: { fit: "fixed", columns: 3 } },
		{ name: "Twelve columns", values: { fit: "fixed", columns: 12, gap: 8, items: 12, uneven: false } },
		{ name: "Fill down, then across", values: { fit: "fixed", columns: 3, flow: "column", rows: 2, uneven: false } },
	],
	build(values) {
		const fixed = values.fit === "fixed";
		const flow = str(values, "flow");
		const downwards = fixed && flow === "column";
		const [columns, items, gap, min, rows] = ["columns", "items", "gap", "min", "rows"].map((name) => num(values, name));
		const css = rule(".layout", {
			display: "grid",
			"grid-template-columns": fixed ? `repeat(${columns}, minmax(0, 1fr))` : `repeat(${str(values, "fit")}, minmax(min(${min}px, 100%), 1fr))`,
			"grid-template-rows": downwards && `repeat(${rows}, auto)`,
			"grid-auto-flow": fixed && flow !== "row" && flow,
			"align-items": str(values, "align"),
			gap: gap > 0 && px(gap),
		});
		const notes: LabNote[] = [];
		if (!fixed) {
			notes.push({ tone: "info", text: `No media query needed: a column is added as soon as another ${min}px fits. min(${min}px, 100%) stops the cards from sticking out of a narrower box.` });
		}
		if (downwards && items > columns * rows)
			notes.push({ tone: "warn", text: `${items} items do not fit in ${columns} × ${rows} cells. The browser adds columns that are only as wide as their content.` });
		if (values.fit === "auto-fit" && items * (min + gap) - gap < 800) notes.push({ tone: "info", text: "With few cards, auto-fit lets them grow over the whole row. Choose auto-fill to keep them at column width." });
		const texts = ["Card", "A card with more text in it than the others", "Card", "Two short\nlines", "Card"];
		const html = `<div class="layout">\n${Array.from({ length: items }, (_, index) => `  <div>${values.uneven === true ? texts[index % texts.length].replace("\n", "<br>") : index + 1}</div>`).join("\n")}\n</div>`;
		return {
			css,
			html,
			markup: html,
			stage: sheet(
				rule(".stage", { background: "#f8fafc", padding: "16px", "align-items": "flex-start", "min-height": "160px" }),
				rule(".demo", { width: "100%", "min-width": 0 }),
				rule(".layout > div", {
					"box-sizing": "border-box",
					"min-width": 0,
					padding: "10px 12px",
					background: "#dbe4ff",
					border: "1px solid #7c8fd6",
					"border-radius": "6px",
					color: "#1e2a55",
					font: "600 14px/1.4 system-ui, sans-serif",
					"overflow-wrap": "anywhere",
				}),
			),
			notes,
		};
	},
};
