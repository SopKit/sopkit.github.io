/** Boxes and arrows of a system diagram: the data, its geometry and the files made from it. */

export const KINDS = {
	client: { label: "Client", fill: "#e0edff", line: "#2f5fd0" },
	gateway: { label: "Gateway", fill: "#efe5fb", line: "#7a3fb0" },
	service: { label: "Service", fill: "#e2f4e8", line: "#1f7a4d" },
	worker: { label: "Worker", fill: "#eef4d8", line: "#66781c" },
	database: { label: "Database", fill: "#fde6e8", line: "#b3324f" },
	cache: { label: "Cache", fill: "#ddf3f6", line: "#17707f" },
	queue: { label: "Queue", fill: "#e6e6fb", line: "#4a49b5" },
	storage: { label: "Storage", fill: "#fbeeda", line: "#94611a" },
	external: { label: "Outside system", fill: "#eceef1", line: "#59616b" },
} as const;

export type Kind = keyof typeof KINDS;

export interface Box {
	id: string;
	name: string;
	kind: Kind;
	x: number;
	y: number;
}

export interface Arrow {
	id: string;
	from: string;
	to: string;
	label: string;
	dashed: boolean;
	both: boolean;
}

export interface Diagram {
	boxes: Box[];
	arrows: Arrow[];
}

export const BOX = { width: 160, height: 64 };
const GAP_X = 110;
const GAP_Y = 46;
const EDGE = 30;
const GRID = 10;
const MOST = 200;
const FONT = "system-ui, -apple-system, 'Segoe UI', sans-serif";

export const snap = (value: number) => Math.max(EDGE, Math.round(value / GRID) * GRID);

export const TEMPLATES: { name: string; diagram: Diagram }[] = [
	{
		name: "Web shop",
		diagram: arrange({
			boxes: [
				{ id: "n1", name: "Browser", kind: "client", x: 0, y: 0 },
				{ id: "n2", name: "API gateway", kind: "gateway", x: 0, y: 0 },
				{ id: "n3", name: "Catalogue service", kind: "service", x: 0, y: 0 },
				{ id: "n4", name: "Order service", kind: "service", x: 0, y: 0 },
				{ id: "n5", name: "Product cache", kind: "cache", x: 0, y: 0 },
				{ id: "n6", name: "Orders database", kind: "database", x: 0, y: 0 },
				{ id: "n7", name: "Payment provider", kind: "external", x: 0, y: 0 },
			],
			arrows: [
				{ id: "a1", from: "n1", to: "n2", label: "HTTPS", dashed: false, both: false },
				{ id: "a2", from: "n2", to: "n3", label: "", dashed: false, both: false },
				{ id: "a3", from: "n2", to: "n4", label: "", dashed: false, both: false },
				{ id: "a4", from: "n3", to: "n5", label: "read", dashed: false, both: false },
				{ id: "a5", from: "n4", to: "n6", label: "SQL", dashed: false, both: false },
				{ id: "a6", from: "n4", to: "n7", label: "charge", dashed: false, both: false },
			],
		}),
	},
	{
		name: "Event pipeline",
		diagram: arrange({
			boxes: [
				{ id: "n1", name: "Sensors", kind: "client", x: 0, y: 0 },
				{ id: "n2", name: "Intake service", kind: "service", x: 0, y: 0 },
				{ id: "n3", name: "Event queue", kind: "queue", x: 0, y: 0 },
				{ id: "n4", name: "Alert worker", kind: "worker", x: 0, y: 0 },
				{ id: "n5", name: "Archive worker", kind: "worker", x: 0, y: 0 },
				{ id: "n6", name: "E-mail service", kind: "external", x: 0, y: 0 },
				{ id: "n7", name: "File storage", kind: "storage", x: 0, y: 0 },
			],
			arrows: [
				{ id: "a1", from: "n1", to: "n2", label: "MQTT", dashed: false, both: false },
				{ id: "a2", from: "n2", to: "n3", label: "publish", dashed: false, both: false },
				{ id: "a3", from: "n3", to: "n4", label: "", dashed: true, both: false },
				{ id: "a4", from: "n3", to: "n5", label: "", dashed: true, both: false },
				{ id: "a5", from: "n4", to: "n6", label: "", dashed: false, both: false },
				{ id: "a6", from: "n5", to: "n7", label: "hourly", dashed: false, both: false },
			],
		}),
	},
	{ name: "Empty page", diagram: { boxes: [], arrows: [] } },
];

export function nextId(diagram: Diagram, letter: "n" | "a"): string {
	const used = (letter === "n" ? diagram.boxes : diagram.arrows).map(({ id }) => Number(id.slice(1)) || 0);
	return `${letter}${Math.max(0, ...used) + 1}`;
}

export function addBox(diagram: Diagram, kind: Kind, near?: Box): { diagram: Diagram; box: Box } {
	let x = near ? near.x + BOX.width + GAP_X : EDGE + GRID;
	let y = near ? near.y : EDGE + GRID;
	const taken = () => diagram.boxes.some((box) => Math.abs(box.x - x) < BOX.width + GRID && Math.abs(box.y - y) < BOX.height + GRID);
	while (taken()) y += BOX.height + GAP_Y;
	x = snap(x);
	y = snap(y);
	const box: Box = { id: nextId(diagram, "n"), name: KINDS[kind].label, kind, x, y };
	return { diagram: { ...diagram, boxes: [...diagram.boxes, box] }, box };
}

export const changeBox = (diagram: Diagram, id: string, part: Partial<Omit<Box, "id">>): Diagram => ({ ...diagram, boxes: diagram.boxes.map((box) => (box.id === id ? { ...box, ...part } : box)) });
export const changeArrow = (diagram: Diagram, id: string, part: Partial<Omit<Arrow, "id">>): Diagram => ({ ...diagram, arrows: diagram.arrows.map((arrow) => (arrow.id === id ? { ...arrow, ...part } : arrow)) });
export const removeArrow = (diagram: Diagram, id: string): Diagram => ({ ...diagram, arrows: diagram.arrows.filter((arrow) => arrow.id !== id) });
export const removeBox = (diagram: Diagram, id: string): Diagram => ({ boxes: diagram.boxes.filter((box) => box.id !== id), arrows: diagram.arrows.filter((arrow) => arrow.from !== id && arrow.to !== id) });

export function connect(diagram: Diagram, from: string, to: string): Diagram {
	if (from === to || diagram.arrows.some((arrow) => arrow.from === from && arrow.to === to)) return diagram;
	return { ...diagram, arrows: [...diagram.arrows, { id: nextId(diagram, "a"), from, to, label: "", dashed: false, both: false }] };
}

/** Puts the boxes in columns that follow the arrows from left to right. */
export function arrange(diagram: Diagram): Diagram {
	const column = new Map<string, number>();
	const visit = (id: string, depth: number, path: Set<string>) => {
		if (path.has(id) || (column.get(id) ?? -1) >= depth) return;
		column.set(id, depth);
		const next = new Set(path).add(id);
		for (const arrow of diagram.arrows) if (arrow.from === id) visit(arrow.to, depth + 1, next);
	};
	const targets = new Set(diagram.arrows.map((arrow) => arrow.to));
	for (const { id } of diagram.boxes) if (!targets.has(id)) visit(id, 0, new Set());
	// Boxes that only appear in a circle have no start: the first one is used.
	for (const { id } of diagram.boxes) if (!column.has(id)) visit(id, 0, new Set());
	const columns: Box[][] = [];
	for (const box of diagram.boxes) (columns[column.get(box.id) ?? 0] ??= []).push(box);
	const tallest = Math.max(0, ...columns.map((boxes) => boxes?.length ?? 0));
	const place = new Map<string, { x: number; y: number }>();
	const order = new Map<string, number>();
	for (const [index, boxes = []] of columns.entries()) {
		// A box goes near the boxes that point to it, so that fewer arrows cross.
		const wanted = (box: Box) => {
			const from = diagram.arrows.filter((arrow) => arrow.to === box.id && order.has(arrow.from)).map((arrow) => order.get(arrow.from) as number);
			return from.length > 0 ? from.reduce((sum, value) => sum + value, 0) / from.length : Number.POSITIVE_INFINITY;
		};
		const sorted = index === 0 ? boxes : [...boxes].sort((a, b) => wanted(a) - wanted(b) || 0);
		const top = EDGE + GRID + ((tallest - sorted.length) * (BOX.height + GAP_Y)) / 2;
		for (const [row, box] of sorted.entries()) {
			order.set(box.id, (row + 0.5) / sorted.length);
			place.set(box.id, { x: snap(EDGE + GRID + index * (BOX.width + GAP_X)), y: snap(top + row * (BOX.height + GAP_Y)) });
		}
	}
	return { ...diagram, boxes: diagram.boxes.map((box) => ({ ...box, ...place.get(box.id) })) };
}

export function sizeOf({ boxes }: Diagram): { width: number; height: number } {
	return { width: Math.max(0, ...boxes.map((box) => box.x + BOX.width)) + EDGE + GRID, height: Math.max(0, ...boxes.map((box) => box.y + BOX.height)) + EDGE + GRID };
}

/** Where the line between two boxes leaves the first and meets the second. Opposite arrows run side by side. */
export function lineOf(diagram: Diagram, arrow: Arrow): { x1: number; y1: number; x2: number; y2: number } | null {
	const [from, to] = [arrow.from, arrow.to].map((id) => diagram.boxes.find((box) => box.id === id));
	if (!from || !to) return null;
	const a = { x: from.x + BOX.width / 2, y: from.y + BOX.height / 2 };
	const b = { x: to.x + BOX.width / 2, y: to.y + BOX.height / 2 };
	const length = Math.hypot(b.x - a.x, b.y - a.y);
	if (length === 0) return null;
	const [ux, uy] = [(b.x - a.x) / length, (b.y - a.y) / length];
	if (diagram.arrows.some((other) => other.from === arrow.to && other.to === arrow.from)) for (const point of [a, b]) {
		point.x -= uy * 9;
		point.y += ux * 9;
	}
	const reach = (point: { x: number; y: number }, box: Box, dx: number, dy: number) => {
		const toSide = dx === 0 ? Number.POSITIVE_INFINITY : ((dx > 0 ? box.x + BOX.width : box.x) - point.x) / dx;
		const toEnd = dy === 0 ? Number.POSITIVE_INFINITY : ((dy > 0 ? box.y + BOX.height : box.y) - point.y) / dy;
		return Math.min(toSide, toEnd);
	};
	const start = reach(a, from, ux, uy) + 2;
	const end = reach(b, to, -ux, -uy) + 3;
	const round = (value: number) => Math.round(value * 10) / 10;
	return { x1: round(a.x + ux * start), y1: round(a.y + uy * start), x2: round(b.x - ux * end), y2: round(b.y - uy * end) };
}

const safe = (text: string) => text.replace(/[^\u0009\u000a\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, "").replace(/[&<>"]/g, (sign) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[sign] as string);

/** At most two lines of about 19 characters. */
export function nameLines(name: string): string[] {
	const words = name.trim().split(/\s+/);
	const lines = [""];
	for (const word of words) {
		const current = lines[lines.length - 1];
		if (current && Array.from(`${current} ${word}`).length > 19) lines.push(word);
		else lines[lines.length - 1] = current ? `${current} ${word}` : word;
	}
	const cut = (line: string) => (Array.from(line).length > 20 ? `${Array.from(line).slice(0, 19).join("")}…` : line);
	return lines.length > 2 ? [cut(lines[0]), cut(lines.slice(1).join(" "))] : lines.map(cut);
}

/** The drawing without the outer element. The page and the saved file use the same text. */
export function drawing(diagram: Diagram): string {
	const arrows = diagram.arrows.map((arrow) => {
		const line = lineOf(diagram, arrow);
		if (!line) return "";
		const label = arrow.label.trim();
		const width = Array.from(label).length * 6.6 + 10;
		const [x, y] = [(line.x1 + line.x2) / 2, (line.y1 + line.y2) / 2];
		return `<line x1="${line.x1}" y1="${line.y1}" x2="${line.x2}" y2="${line.y2}" stroke="#4a525c" stroke-width="1.6"${arrow.dashed ? ' stroke-dasharray="6 5"' : ""} marker-end="url(#arrow)"${arrow.both ? ' marker-start="url(#arrow)"' : ""}/>${label ? `<rect x="${x - width / 2}" y="${y - 10}" width="${width}" height="20" fill="#fff"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="12" fill="#30363d">${safe(label)}</text>` : ""}`;
	});
	const boxes = diagram.boxes.map((box) => {
		const { fill, line, label } = KINDS[box.kind];
		const middle = box.x + BOX.width / 2;
		const lines = nameLines(box.name);
		const first = box.y + (lines.length > 1 ? 34 : 42);
		const shape = box.kind === "database" || box.kind === "storage"
			? `<path d="M${box.x} ${box.y + 7}a80 7 0 0 1 160 0v50a80 7 0 0 1-160 0z" fill="${fill}" stroke="${line}" stroke-width="1.6"/><path d="M${box.x} ${box.y + 7}a80 7 0 0 0 160 0" fill="none" stroke="${line}" stroke-width="1.6"/>`
			: `<rect x="${box.x}" y="${box.y}" width="${BOX.width}" height="${BOX.height}" rx="${box.kind === "client" ? 32 : 8}" fill="${fill}" stroke="${line}" stroke-width="1.6"${box.kind === "external" ? ' stroke-dasharray="6 4"' : ""}/>`;
		return `<g>${shape}<text x="${middle}" y="${box.y + 20}" text-anchor="middle" font-size="10" fill="${line}">${label}</text>${lines.map((text, index) => `<text x="${middle}" y="${first + index * 16}" text-anchor="middle" font-size="14" font-weight="600" fill="#1f2328">${safe(text)}</text>`).join("")}</g>`;
	});
	return `<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#4a525c"/></marker></defs><g font-family="${FONT}">${arrows.join("")}${boxes.join("")}</g>`;
}

export function toSvg(diagram: Diagram): string {
	const { width, height } = sizeOf(diagram);
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="#fff"/>${drawing(diagram)}</svg>`;
}

const SHAPES: Record<Kind, [string, string]> = { client: ["([", "])"], gateway: ["{{", "}}"], service: ["[", "]"], worker: ["[[", "]]"], database: ["[(", ")]"], cache: ["[(", ")]"], queue: ["[/", "/]"], storage: ["[(", ")]"], external: ["[", "]"] };
const inMermaid = (text: string) => `"${text.replace(/&/g, "#amp;").replace(/"/g, "'").replace(/</g, "#lt;").replace(/>/g, "#gt;").replace(/\s+/g, " ").trim()}"`;

export function toMermaid(diagram: Diagram): string {
	return [
		"flowchart LR",
		...diagram.boxes.map((box) => `    ${box.id}${SHAPES[box.kind][0]}${inMermaid(box.name || KINDS[box.kind].label)}${SHAPES[box.kind][1]}`),
		...diagram.arrows.map((arrow) => `    ${arrow.from} ${arrow.both ? "<" : ""}${arrow.dashed ? "-.->" : "-->"}${arrow.label.trim() ? `|${inMermaid(arrow.label)}|` : ""} ${arrow.to}`),
	].join("\n");
}

export const toJson = (diagram: Diagram) => JSON.stringify({ type: "sopkit-architecture", ...diagram }, null, 2);

/** Reads a saved diagram and drops whatever does not fit, so that a damaged file cannot break the page. */
export function fromJson(text: string): Diagram {
	let data: { boxes?: unknown; arrows?: unknown };
	try {
		data = JSON.parse(text);
	} catch {
		throw new Error("This is not a saved diagram: the file is not valid JSON.");
	}
	if (!Array.isArray(data?.boxes)) throw new Error("This is not a saved diagram: it has no boxes.");
	const boxes: Box[] = [];
	for (const entry of data.boxes.slice(0, MOST) as Partial<Box>[]) {
		if (!entry || typeof entry.id !== "string" || !/^n\d{1,6}$/.test(entry.id) || boxes.some((box) => box.id === entry.id)) continue;
		const place = (value: unknown) => snap(Math.min(10_000, Number.isFinite(Number(value)) ? Number(value) : 0));
		boxes.push({ id: entry.id, name: String(entry.name ?? "").slice(0, 80), kind: Object.prototype.hasOwnProperty.call(KINDS, String(entry.kind)) ? (entry.kind as Kind) : "service", x: place(entry.x), y: place(entry.y) });
	}
	let diagram: Diagram = { boxes, arrows: [] };
	for (const entry of (Array.isArray(data.arrows) ? data.arrows.slice(0, MOST * 2) : []) as Partial<Arrow>[]) {
		if (!entry || !boxes.some((box) => box.id === entry.from) || !boxes.some((box) => box.id === entry.to)) continue;
		const next = connect(diagram, entry.from as string, entry.to as string);
		if (next === diagram) continue;
		diagram = changeArrow(next, next.arrows[next.arrows.length - 1].id, { label: String(entry.label ?? "").slice(0, 60), dashed: entry.dashed === true, both: entry.both === true });
	}
	return diagram;
}
