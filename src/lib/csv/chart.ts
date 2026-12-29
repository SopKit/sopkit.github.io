/** Draws simple charts from table columns as SVG text. No library and no network. */
import { show } from "@/lib/calculators/descriptive-stats";

export type ChartKind = "Bar" | "Line" | "Pie" | "Scatter" | "Histogram";

export interface ChartInput {
	kind: ChartKind;
	labels: string[];
	values: number[];
	/** Horizontal values of a scatter chart. */
	across?: number[];
	labelName: string;
	valueName: string;
}

const COLOURS = ["#2f5fd0", "#c2571a", "#2a7f62", "#8b3fa8", "#a8871a", "#b3324f", "#3b7f9e", "#6b6b6b", "#5f8f2f", "#7a5a3a"];
const INK = "#1f2328";
const GRID = "#d1d9e0";
const FONT = 'font-family="system-ui, sans-serif"';

const safe = (value: string) =>
	value.replace(/[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, "").replace(/[&<>"]/g, (sign) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[sign] ?? sign);
const clip = (value: string, most: number) => {
	const letters = Array.from(value.replace(/\s+/g, " ").trim());
	return safe(letters.length > most ? `${letters.slice(0, most - 1).join("")}…` : letters.join(""));
};
const text = (x: number, y: number, value: string, more = "") => `<text x="${round(x)}" y="${round(y)}" ${FONT} font-size="13" fill="${INK}" ${more}>${value}</text>`;
const round = (value: number) => Math.round(value * 100) / 100;

/** Round steps of 1, 2 or 5 that cover the values. */
export function ticks(low: number, high: number, wanted = 5): number[] {
	if (low === high) {
		const pad = Math.abs(low) || 1;
		return low === 0 ? [0, 1] : ticks(low - pad, high + pad, wanted);
	}
	const rough = (high - low) / wanted;
	const power = 10 ** Math.floor(Math.log10(rough));
	const step = ([1, 2, 5, 10].find((factor) => factor * power >= rough * (1 - 1e-9)) ?? 10) * power;
	const first = Math.floor(low / step + 1e-9);
	const last = Math.ceil(high / step - 1e-9);
	return Array.from({ length: last - first + 1 }, (_, index) => Number(((first + index) * step).toPrecision(12)));
}

const frame = (width: number, height: number, title: string, body: string) =>
	`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${safe(title)}"><rect width="${width}" height="${height}" fill="#fff"/>${text(16, 26, clip(title, 80), 'font-weight="600"')}${body}</svg>`;

const range = (values: number[]) => values.reduce(([low, high], value) => [Math.min(low, value), Math.max(high, value)], [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]);

function bars({ labels, values, labelName, valueName }: ChartInput): string {
	const [low, high] = range([0, ...values]);
	const marks = ticks(low, high);
	const [from, to] = [marks[0], marks[marks.length - 1]];
	const left = 190;
	const width = 800;
	const plot = width - left - 80;
	const top = 44;
	const height = top + values.length * 28 + 40;
	const at = (value: number) => left + ((value - from) / (to - from)) * plot;
	const lines = marks.map((mark) => `<path d="M${round(at(mark))} ${top}V${height - 36}" stroke="${mark === 0 ? INK : GRID}"/>${text(at(mark), height - 16, show(mark, 6), 'text-anchor="middle"')}`);
	const rows = values.map((value, index) => {
		const y = top + index * 28 + 4;
		const start = Math.min(at(0), at(value));
		return `${text(left - 10, y + 15, clip(labels[index], 24), 'text-anchor="end"')}<rect x="${round(start)}" y="${y}" width="${round(Math.max(1, Math.abs(at(value) - at(0))))}" height="20" rx="2" fill="${COLOURS[0]}"/>${text(Math.max(at(0), at(value)) + 6, y + 15, show(value, 6))}`;
	});
	return frame(width, height, `${valueName} by ${labelName}`, lines.join("") + rows.join(""));
}

function axes(title: string, xMarks: { at: number; label: string }[], yMarks: number[], y: (value: number) => number, body: string, below: string, beside: string) {
	const grid = yMarks.map((mark) => `<path d="M80 ${round(y(mark))}H770" stroke="${GRID}"/>${text(72, y(mark) + 4, show(mark, 6), 'text-anchor="end"')}`).join("");
	const under = xMarks.map((mark) => text(mark.at, 404, mark.label, 'text-anchor="middle"')).join("");
	return frame(800, 440, title, `${grid}${under}${text(425, 430, clip(below, 60), 'text-anchor="middle"')}${text(16, 46, clip(beside, 40))}${body}`);
}

const TOP = 60;
const BOTTOM = 380;

function line({ labels, values, labelName, valueName }: ChartInput): string {
	const marks = ticks(...(range(values) as [number, number]));
	const [from, to] = [marks[0], marks[marks.length - 1]];
	const y = (value: number) => BOTTOM - ((value - from) / (to - from)) * (BOTTOM - TOP);
	const x = (index: number) => (values.length === 1 ? 425 : 90 + (index / (values.length - 1)) * 670);
	const every = Math.max(1, Math.ceil(values.length / 7));
	const points = values.map((value, index) => `${round(x(index))},${round(y(value))}`);
	const dots = values.length <= 60 ? points.map((point) => `<circle cx="${point.split(",")[0]}" cy="${point.split(",")[1]}" r="3.5" fill="${COLOURS[0]}"/>`).join("") : "";
	const below = labels.flatMap((label, index) => (index % every === 0 ? [{ at: x(index), label: clip(label, 12) }] : []));
	return axes(`${valueName} by ${labelName}`, below, marks, y, `<polyline points="${points.join(" ")}" fill="none" stroke="${COLOURS[0]}" stroke-width="2" stroke-linejoin="round"/>${dots}`, labelName, valueName);
}

function scatter({ values, across = [], labelName, valueName }: ChartInput): string {
	const yMarks = ticks(...(range(values) as [number, number]));
	const xMarks = ticks(...(range(across) as [number, number]), 6);
	const scale = (marks: number[], low: number, high: number) => (value: number) => low + ((value - marks[0]) / (marks[marks.length - 1] - marks[0])) * (high - low);
	const y = scale(yMarks, BOTTOM, TOP);
	const x = scale(xMarks, 90, 760);
	const dots = values.map((value, index) => `<circle cx="${round(x(across[index]))}" cy="${round(y(value))}" r="4" fill="${COLOURS[0]}" fill-opacity="0.65"/>`).join("");
	return axes(`${valueName} against ${labelName}`, xMarks.map((mark) => ({ at: x(mark), label: show(mark, 6) })), yMarks, y, dots, labelName, valueName);
}

/** Equal groups with round limits. The last group includes its upper limit. */
export function histogramGroups(values: number[]): { from: number; to: number; count: number }[] {
	const [low, high] = range(values);
	const marks = ticks(low, high, Math.min(20, Math.max(4, Math.ceil(Math.log2(values.length) + 1))));
	const groups = marks.slice(1).map((to, index) => ({ from: marks[index], to, count: 0 }));
	const step = marks[1] - marks[0];
	for (const value of values) groups[Math.min(groups.length - 1, Math.max(0, Math.floor((value - marks[0]) / step + 1e-9)))].count++;
	return groups;
}

function histogram({ values, valueName }: ChartInput): string {
	const groups = histogramGroups(values);
	const marks = ticks(0, groups.reduce((most, group) => Math.max(most, group.count), 1)).filter(Number.isInteger);
	const y = (value: number) => BOTTOM - (value / marks[marks.length - 1]) * (BOTTOM - TOP);
	const wide = 670 / groups.length;
	const every = Math.max(1, Math.ceil(groups.length / 8));
	const body = groups.map((group, index) => `<rect x="${round(90 + index * wide + 1)}" y="${round(y(group.count))}" width="${round(wide - 2)}" height="${round(BOTTOM - y(group.count))}" fill="${COLOURS[0]}"/>`).join("");
	const below = [...groups.map((group) => group.from), groups[groups.length - 1].to].flatMap((limit, index) => (index % every === 0 ? [{ at: 90 + index * wide, label: show(limit, 6) }] : []));
	return axes(`Distribution of ${valueName}`, below, marks, y, body, valueName, "Rows");
}

function pie({ labels, values, labelName, valueName }: ChartInput): string {
	const total = values.reduce((a, b) => a + b, 0);
	const sorted = values.map((value, index) => ({ value, label: labels[index] })).filter(({ value }) => value > 0).sort((a, b) => b.value - a.value);
	const slices = sorted.length > 10 ? [...sorted.slice(0, 9), { label: `${sorted.length - 9} others`, value: sorted.slice(9).reduce((sum, item) => sum + item.value, 0) }] : sorted;
	let angle = -Math.PI / 2;
	const body = slices.map(({ value, label }, index) => {
		const next = angle + (value / total) * Math.PI * 2;
		const point = (turn: number) => `${round(200 + 150 * Math.cos(turn))} ${round(220 + 150 * Math.sin(turn))}`;
		const colour = COLOURS[index % COLOURS.length];
		const shape = slices.length === 1 ? `<circle cx="200" cy="220" r="150" fill="${colour}"/>` : `<path d="M200 220L${point(angle)}A150 150 0 ${next - angle > Math.PI ? 1 : 0} 1 ${point(next)}Z" fill="${colour}" stroke="#fff"/>`;
		angle = next;
		const y = 80 + index * 28;
		return `${shape}<rect x="400" y="${y - 12}" width="14" height="14" fill="${colour}"/>${text(424, y, `${clip(label, 30)}: ${show(value, 6)} (${((value / total) * 100).toFixed(1)}%)`)}`;
	});
	return frame(800, 400, `${valueName} by ${labelName}`, body.join(""));
}

export function drawChart(input: ChartInput): string {
	if (!input.values.length) throw new Error(`The column "${input.valueName}" holds no numbers.`);
	switch (input.kind) {
		case "Bar":
			return bars(input);
		case "Line":
			return line(input);
		case "Scatter":
			return scatter(input);
		case "Histogram":
			return histogram(input);
		case "Pie":
			if (input.values.some((value) => value < 0)) throw new Error("A pie chart cannot show negative numbers. Choose a bar chart.");
			if (!input.values.some((value) => value > 0)) throw new Error("A pie chart needs at least one value above zero.");
			return pie(input);
	}
}
