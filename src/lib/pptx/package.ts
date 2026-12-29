/** Reads the parts of a PowerPoint file: XML, relationships, theme and colours. */

export type Entries = Record<string, Uint8Array>;

export interface XmlParser {
	parseFromString(source: string, type: "application/xml"): Document;
}

export interface Relation {
	type: string;
	target: string;
	external: boolean;
}

export interface Part {
	path: string;
	root: Element;
	rels: Map<string, Relation>;
}

/** Slide sizes are stored in EMU: 12,700 to a point. */
export const EMU = 12700;

export function kids(node: Element | null | undefined): Element[] {
	const out: Element[] = [];
	for (let child = node?.firstChild; child; child = child.nextSibling) if (child.nodeType === 1) out.push(child as Element);
	return out;
}

/** Follows a path of child names, such as "nvPr/ph". */
export function find(node: Element | null | undefined, path: string): Element | null {
	let at: Element | null = node ?? null;
	for (const name of path.split("/")) {
		at = kids(at).find((child) => child.localName === name) ?? null;
		if (!at) return null;
	}
	return at;
}

export const attr = (node: Element | null | undefined, name: string): string | null => (node?.hasAttribute(name) ? node.getAttribute(name) : null);

export function num(node: Element | null | undefined, name: string, fallback = 0): number {
	const value = Number(attr(node, name) ?? Number.NaN);
	return Number.isFinite(value) ? value : fallback;
}

export const flag = (node: Element | null | undefined, name: string, fallback = false): boolean => {
	const value = attr(node, name);
	return value === null ? fallback : value === "1" || value === "true" || value === "on";
};

/** Reads an attribute of the relationships namespace, whatever its prefix. */
export function relId(node: Element | null | undefined, name: string): string | null {
	for (const item of Array.from(node?.attributes ?? [])) if (item.localName === name && /relationships/i.test(item.namespaceURI ?? "")) return item.value;
	return null;
}

function resolve(base: string, target: string): string {
	const parts = target.startsWith("/") ? [] : base.split("/").slice(0, -1);
	for (const piece of target.replace(/^\//, "").split("/")) {
		if (piece === "..") parts.pop();
		else if (piece && piece !== ".") parts.push(piece);
	}
	return parts.join("/");
}

export class Package {
	private readonly parts = new Map<string, Part | null>();
	private readonly names: Map<string, string>;

	constructor(
		readonly entries: Entries,
		private readonly parser: XmlParser,
	) {
		// Some programs write part names in another case than the links to them.
		this.names = new Map(Object.keys(entries).map((name) => [name.replace(/\\/g, "/").toLowerCase(), name]));
	}

	bytes(path: string): Uint8Array | null {
		const name = this.names.get(path.toLowerCase());
		return name === undefined ? null : this.entries[name];
	}

	private xml(path: string): Element | null {
		const bytes = this.bytes(path);
		if (!bytes) return null;
		const encoding = bytes[0] === 0xff && bytes[1] === 0xfe ? "utf-16le" : bytes[0] === 0xfe && bytes[1] === 0xff ? "utf-16be" : "utf-8";
		try {
			const root = this.parser.parseFromString(new TextDecoder(encoding).decode(bytes), "application/xml").documentElement;
			return root && root.localName !== "parsererror" && !root.getElementsByTagName("parsererror").length ? root : null;
		} catch {
			return null;
		}
	}

	part(path: string): Part | null {
		let part = this.parts.get(path);
		if (part !== undefined) return part;
		const root = this.xml(path);
		part = root && { path, root, rels: this.relations(path) };
		this.parts.set(path, part);
		return part;
	}

	/** Links of a part to other parts; an empty path gives the links of the whole file. */
	private relations(path: string): Map<string, Relation> {
		const rels = new Map<string, Relation>();
		const cut = path.lastIndexOf("/") + 1;
		for (const item of kids(this.xml(`${path.slice(0, cut)}_rels/${path.slice(cut)}.rels`))) {
			const external = attr(item, "TargetMode") === "External";
			const target = attr(item, "Target") ?? "";
			rels.set(attr(item, "Id") ?? "", { type: (attr(item, "Type") ?? "").split("/").pop() ?? "", target: external ? target : resolve(path, decode(target)), external });
		}
		return rels;
	}

	/** The presentation itself, wherever the file keeps it. */
	main(): Part | null {
		for (const rel of this.relations("").values()) if (rel.type === "officeDocument") return this.part(rel.target);
		return this.part("ppt/presentation.xml");
	}

	/** The part linked with a relationship of this type, such as the layout of a slide. */
	linked(part: Part | null, type: string): Part | null {
		for (const rel of part?.rels.values() ?? []) if (rel.type === type && !rel.external) return this.part(rel.target);
		return null;
	}
}

function decode(target: string): string {
	try {
		return decodeURIComponent(target);
	} catch {
		return target;
	}
}

export interface Colour {
	hex: string;
	alpha: number;
}

export interface Theme {
	colours: Map<string, string>;
	major: string;
	minor: string;
	fills: Element[];
	backgrounds: Element[];
	lines: Element[];
	part: Part | null;
}

const NAMED: Record<string, string> = {
	black: "000000", white: "ffffff", red: "ff0000", green: "008000", blue: "0000ff", yellow: "ffff00", gray: "808080", grey: "808080", orange: "ffa500", purple: "800080",
	cyan: "00ffff", magenta: "ff00ff", ltGray: "d3d3d3", lightGray: "d3d3d3", dkGray: "a9a9a9", darkGray: "a9a9a9", navy: "000080", teal: "008080", maroon: "800000", lime: "00ff00", silver: "c0c0c0",
	brown: "a52a2a", pink: "ffc0cb", gold: "ffd700", dkBlue: "00008b", darkBlue: "00008b", dkRed: "8b0000", darkRed: "8b0000", dkGreen: "006400", darkGreen: "006400", ltBlue: "add8e6", lightBlue: "add8e6",
};

export function readTheme(part: Part | null): Theme {
	const elements = find(part?.root, "themeElements");
	const colours = new Map<string, string>();
	for (const slot of kids(find(elements, "clrScheme"))) {
		const value = kids(slot)[0];
		if (value) colours.set(slot.localName, (attr(value, "lastClr") ?? attr(value, "val") ?? "000000").toLowerCase());
	}
	const font = (kind: string) => attr(find(elements, `fontScheme/${kind}/latin`), "typeface") || "";
	return {
		colours,
		major: font("majorFont"),
		minor: font("minorFont"),
		fills: kids(find(elements, "fmtScheme/fillStyleLst")),
		backgrounds: kids(find(elements, "fmtScheme/bgFillStyleLst")),
		lines: kids(find(elements, "fmtScheme/lnStyleLst")),
		part,
	};
}

/** Theme and colour names as they apply on one slide. */
export interface Palette {
	theme: Theme;
	map: Map<string, string>;
}

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const fromLinear = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const clamp = (v: number) => Math.min(1, Math.max(0, v));

function toHsl([r, g, b]: number[]): [number, number, number] {
	const max = Math.max(r, g, b);
	const min = Math.min(r, g, b);
	const l = (max + min) / 2;
	const d = max - min;
	if (!d) return [0, 0, l];
	const s = d / (1 - Math.abs(2 * l - 1));
	const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
	return [h / 6, s, l];
}

function fromHsl(h: number, s: number, l: number): number[] {
	const a = s * Math.min(l, 1 - l);
	return [0, 8, 4].map((n) => {
		const k = (n + h * 12) % 12;
		return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
	});
}

/** Reads a colour with its changes, such as "accent 1, 40% lighter". */
export function readColour(node: Element | null | undefined, palette: Palette, base?: string | null): Colour | null {
	if (!node) return null;
	let hex: string | undefined;
	const value = attr(node, "val") ?? "";
	if (node.localName === "srgbClr") hex = value;
	else if (node.localName === "sysClr") hex = attr(node, "lastClr") ?? (value === "window" ? "ffffff" : "000000");
	else if (node.localName === "prstClr") hex = NAMED[value] ?? "000000";
	else if (node.localName === "schemeClr") hex = value === "phClr" ? (base ?? undefined) : palette.theme.colours.get(palette.map.get(value) ?? value);
	else if (node.localName === "scrgbClr") hex = ["r", "g", "b"].map((name) => byte(fromLinear(clamp(num(node, name) / 100000)))).join("");
	else if (node.localName === "hslClr") hex = fromHsl(num(node, "hue") / 21600000, num(node, "sat") / 100000, num(node, "lum") / 100000).map(byte).join("");
	else return readColour(kids(node).find((child) => /Clr$/.test(child.localName)), palette, base);
	if (!hex || !/^[0-9a-f]{6}$/i.test(hex)) return null;
	let rgb = [0, 2, 4].map((at) => Number.parseInt((hex as string).slice(at, at + 2), 16) / 255);
	let alpha = 1;
	for (const change of kids(node)) {
		const amount = num(change, "val", 100000) / 100000;
		const hsl = (edit: (h: number, s: number, l: number) => [number, number, number]) => {
			const [h, s, l] = edit(...toHsl(rgb));
			rgb = fromHsl(((h % 1) + 1) % 1, clamp(s), clamp(l));
		};
		if (change.localName === "alpha") alpha = clamp(amount);
		else if (change.localName === "lumMod") hsl((h, s, l) => [h, s, l * amount]);
		else if (change.localName === "lumOff") hsl((h, s, l) => [h, s, l + amount]);
		else if (change.localName === "satMod") hsl((h, s, l) => [h, s * amount, l]);
		else if (change.localName === "satOff") hsl((h, s, l) => [h, s + amount, l]);
		else if (change.localName === "hueOff") hsl((h, s, l) => [h + num(change, "val") / 21600000, s, l]);
		else if (change.localName === "shade") rgb = rgb.map((v) => fromLinear(clamp(toLinear(v) * amount)));
		else if (change.localName === "tint") rgb = rgb.map((v) => fromLinear(clamp(toLinear(v) * amount + 1 - amount)));
		else if (change.localName === "inv") rgb = rgb.map((v) => 1 - v);
		else if (change.localName === "gray") rgb = rgb.map(() => 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]);
	}
	return { hex: rgb.map(byte).join(""), alpha };
}

const byte = (v: number) => Math.round(clamp(v) * 255).toString(16).padStart(2, "0");

export type Fill =
	| { kind: "none" }
	| { kind: "solid"; colour: Colour }
	| { kind: "gradient"; stops: { at: number; colour: Colour }[]; angle: number; radial: boolean }
	| { kind: "picture"; path: string; blip: Element; crop: Element | null };

const FILLS = new Set(["noFill", "solidFill", "gradFill", "blipFill", "pattFill", "grpFill"]);

export const fillNode = (parent: Element | null | undefined) => kids(parent).find((child) => FILLS.has(child.localName)) ?? null;

/** Reads a fill element. "base" is the colour that a style passes to the theme. */
export function readFill(node: Element | null, palette: Palette, part: Part | null, base?: string | null, group?: Fill | null): Fill | null {
	if (!node) return null;
	if (node.localName === "noFill") return { kind: "none" };
	if (node.localName === "grpFill") return group ?? { kind: "none" };
	if (node.localName === "solidFill") {
		const colour = readColour(kids(node)[0], palette, base);
		return colour && { kind: "solid", colour };
	}
	if (node.localName === "pattFill") {
		const front = readColour(find(node, "fgClr"), palette, base);
		const back = readColour(find(node, "bgClr"), palette, base);
		if (!front || !back) return null;
		// Patterns become the colour they look like from a distance.
		const share = Number(/^(?:pct|dot)(\d+)$/.exec(attr(node, "prst") ?? "")?.[1] ?? 30) / 100;
		const mix = [0, 2, 4].map((at) => byte((Number.parseInt(front.hex.slice(at, at + 2), 16) * share + Number.parseInt(back.hex.slice(at, at + 2), 16) * (1 - share)) / 255));
		return { kind: "solid", colour: { hex: mix.join(""), alpha: 1 } };
	}
	if (node.localName === "gradFill") {
		const stops = kids(find(node, "gsLst"))
			.map((stop) => ({ at: clamp(num(stop, "pos") / 100000), colour: readColour(kids(stop)[0], palette, base) }))
			.filter((stop): stop is { at: number; colour: Colour } => stop.colour !== null)
			.sort((a, b) => a.at - b.at);
		if (!stops.length) return null;
		if (stops.length === 1) return { kind: "solid", colour: stops[0].colour };
		return { kind: "gradient", stops, angle: num(find(node, "lin"), "ang") / 60000, radial: find(node, "path") !== null };
	}
	if (node.localName === "blipFill") {
		const blip = find(node, "blip");
		const rel = part?.rels.get(relId(blip, "embed") ?? "");
		return blip && rel && !rel.external ? { kind: "picture", path: rel.target, blip, crop: find(node, "srcRect") } : { kind: "none" };
	}
	return null;
}

/** One plain colour for a fill, for text and lines that cannot carry a gradient. */
export function flatColour(fill: Fill | null): Colour | null {
	if (fill?.kind === "solid") return fill.colour;
	if (fill?.kind === "gradient") return fill.stops[Math.floor((fill.stops.length - 1) / 2)].colour;
	return null;
}
