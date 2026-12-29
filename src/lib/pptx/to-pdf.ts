/**
 * Turns a PowerPoint file into a PDF with one page per slide. Text stays text.
 * Charts, WMF and EMF pictures and effects such as shadows are not drawn; the
 * result lists the slides that lost something.
 */
import type { PDFDocument } from "pdf-lib";
import type { FontFiles } from "../epub/fonts";
import { PdfFileError } from "../pdf/open-pdf";
import { type Drawn, f, PageInk, rgb } from "../pdf/page-ink";
import type { TextPainter } from "../spreadsheet/sheet-pdf";
import { type Command, type Geometry, shapeGeometry } from "./geometry";
import {
	attr, type Colour, EMU, type Entries, type Fill, fillNode, find, flag, flatColour, kids, num, Package, type Palette, type Part, readColour, readFill, readTheme, relId, type XmlParser,
} from "./package";
import { type StyleChain, type TextBox, TextFlow } from "./text";

export interface SlidesReport {
	pages: number;
	/** Hidden slides that were left out. */
	hidden: number;
	/** Slide numbers with a chart, or with a picture that could not be drawn. */
	charts: number[];
	pictures: number[];
	replacedFonts: string[];
	/** Writing systems drawn as pictures. */
	scripts: string[];
}

export interface SlidesTools {
	parser: XmlParser;
	files: FontFiles;
	painter: TextPainter | null;
	/** Puts a picture into the PDF; null when the format cannot be read. */
	picture: (ink: PageInk, bytes: Uint8Array) => Promise<Drawn | null>;
}

export interface SlidesOptions {
	/** Picks slides by their number in the deck, counted from 0. */
	pick: (count: number) => number[];
	withHidden: boolean;
	title: string;
	progress?: (share: number, label: string) => void;
	signal?: AbortSignal;
}

interface Frame {
	x: number;
	y: number;
	sx: number;
	sy: number;
}

interface Scene {
	part: Part | null;
	palette: Palette;
	flow: TextFlow;
	/** The layout and the master behind this part, for placeholders. */
	parents: (Part | null)[];
	number: number;
	links: { x: number; y: number; width: number; height: number; url: string }[];
}

interface Look {
	fill: Fill | null;
	line: { colour: Colour; width: number; dash: string | null; head: string | null; tail: string | null } | null;
}

const WHOLE: Frame = { x: 0, y: 0, sx: 1 / EMU, sy: 1 / EMU };
const DASHES: Record<string, number[]> = { dot: [1, 1], sysDot: [1, 1], dash: [4, 3], sysDash: [3, 1], lgDash: [8, 3], dashDot: [4, 3, 1, 3], sysDashDot: [3, 1, 1, 1], lgDashDot: [8, 3, 1, 3], lgDashDotDot: [8, 3, 1, 3, 1, 3], sysDashDotDot: [3, 1, 1, 1, 1, 1] };

/** Slides that need a newer PowerPoint carry a simple copy for older programs; that copy is the one to draw. */
function drawables(tree: Element | null): Element[] {
	return kids(tree).flatMap((node) => {
		if (node.localName !== "AlternateContent") return [node];
		const fallback = drawables(find(node, "Fallback"));
		return fallback.length ? fallback : drawables(find(node, "Choice"));
	});
}

const placeholder = (shape: Element) => kids(shape).filter((node) => /^nv\w*Pr$/.test(node.localName)).map((node) => find(node, "nvPr/ph")).find(Boolean) ?? null;

type Role = "title" | "body" | "dt" | "ftr" | "sldNum" | "hdr";
function roleOf(ph: Element): Role {
	const type = attr(ph, "type") ?? "obj";
	if (type === "title" || type === "ctrTitle") return "title";
	return type === "dt" || type === "ftr" || type === "sldNum" || type === "hdr" ? type : "body";
}

function matching(ph: Element, part: Part | null, exact: boolean): Element | null {
	const shapes = kids(find(part?.root, "cSld/spTree")).filter((shape) => placeholder(shape));
	const role = roleOf(ph);
	const index = attr(ph, "idx");
	const same = shapes.filter((shape) => roleOf(placeholder(shape) as Element) === role);
	if (exact && index !== null && role === "body") {
		const hit = shapes.find((shape) => attr(placeholder(shape), "idx") === index);
		if (hit) return hit;
	}
	const type = attr(ph, "type");
	return same.find((shape) => attr(placeholder(shape), "type") === type) ?? same[0] ?? null;
}

const hasText = (body: Element | null) => kids(body).some((node) => node.localName === "p" && kids(node).some((run) => /^(r|fld)$/.test(run.localName) && find(run, "t")?.textContent));

export class SlideWriter {
	private readonly pictures = new Map<string, Drawn | null>();
	readonly charts = new Set<number>();
	readonly lost = new Set<number>();
	readonly replaced = new Set<string>();
	private readonly defaults: Element | null;
	private readonly tableStyles: Part | null;

	constructor(
		private readonly pack: Package,
		private readonly ink: PageInk,
		private readonly tools: SlidesTools,
		private readonly width: number,
		private readonly height: number,
		private readonly deck: Part,
	) {
		this.defaults = find(deck.root, "defaultTextStyle");
		this.tableStyles = pack.linked(deck, "tableStyles");
	}

	async slide(part: Part, number: number): Promise<void> {
		const layout = this.pack.linked(part, "slideLayout");
		const master = this.pack.linked(layout, "slideMaster");
		const theme = readTheme(this.pack.linked(master, "theme"));
		const override = [part, layout].map((item) => find(item?.root, "clrMapOvr/overrideClrMapping")).find(Boolean);
		const palette: Palette = { theme, map: new Map(Array.from((override ?? find(master?.root, "clrMap"))?.attributes ?? [], (item) => [item.localName, item.value])) };
		const links: Scene["links"] = [];
		const scene = (at: Part | null, parents: (Part | null)[]): Scene => ({
			part: at, palette, parents, number, links,
			flow: new TextFlow({ ink: this.ink, palette, part: at, slideNumber: number, replaced: this.replaced, link: (x, y, width, height, url) => links.push({ x, y, width, height, url }) }),
		});

		this.ink.startPage();
		await this.background([part, layout, master], palette);
		const behind = flag(part.root, "showMasterSp", true);
		if (behind && flag(layout?.root, "showMasterSp", true)) await this.tree(find(master?.root, "cSld/spTree"), scene(master, []), WHOLE, true);
		if (behind) await this.tree(find(layout?.root, "cSld/spTree"), scene(layout, [master]), WHOLE, true);
		await this.tree(find(part.root, "cSld/spTree"), scene(part, [layout, master]), WHOLE, false);
		const page = this.ink.endPage(this.width, this.height);
		if (links.length) {
			const { PDFName, PDFString } = this.ink.lib;
			const { context } = this.ink.pdf;
			const refs = links.map(({ x, y, width, height, url }) =>
				context.register(context.obj({ Type: "Annot", Subtype: "Link", Rect: [x, y, x + width, y + height], Border: [0, 0, 0], A: { Type: "Action", S: "URI", URI: PDFString.of(encodeURI(decodeSafe(url)).replace(/[\\()]/g, "\\$&")) } })),
			);
			page.node.set(PDFName.of("Annots"), context.obj(refs));
		}
	}

	private async background(parts: (Part | null)[], palette: Palette): Promise<void> {
		for (const part of parts) {
			const bg = find(part?.root, "cSld/bg");
			if (!bg) continue;
			const reference = find(bg, "bgRef");
			let fill: Fill | null;
			if (reference) {
				const index = num(reference, "idx");
				const { theme } = palette;
				const node = index > 1000 ? theme.backgrounds[index - 1001] : theme.fills[index - 1];
				fill = readFill(node ?? null, palette, theme.part, readColour(kids(reference)[0], palette)?.hex);
			} else fill = readFill(fillNode(find(bg, "bgPr")), palette, part);
			const all = shapeGeometry(null, this.width, this.height);
			await this.paint(all, { x: 0, y: 0, width: this.width, height: this.height }, { fill, line: null }, 0);
			return;
		}
	}

	private async tree(tree: Element | null, scene: Scene, frame: Frame, base: boolean, group: Fill | null = null): Promise<void> {
		for (const node of drawables(tree)) {
			if (flag(kids(kids(node)[0]).find((child) => child.localName === "cNvPr"), "hidden")) continue;
			// Placeholders of the layout and the master only lend their style; they are not printed.
			if (base && placeholder(node)) continue;
			if (node.localName === "grpSp") await this.group(node, scene, frame, base, group);
			else if (/^(sp|cxnSp|pic)$/.test(node.localName)) await this.shape(node, scene, frame, group);
			else if (node.localName === "graphicFrame") await this.graphic(node, scene, frame);
		}
	}

	/** Position of an xfrm element on the slide, in points. */
	private static box(xfrm: Element | null, frame: Frame): TextBox | null {
		const off = find(xfrm, "off");
		const ext = find(xfrm, "ext");
		if (!off || !ext) return null;
		return { x: frame.x + num(off, "x") * frame.sx, y: frame.y + num(off, "y") * frame.sy, width: Math.abs(num(ext, "cx") * frame.sx), height: Math.abs(num(ext, "cy") * frame.sy) };
	}

	/** Turns and mirrors everything drawn inside around the middle of the box. */
	private async turned(box: TextBox, degrees: number, flipX: boolean, flipY: boolean, draw: () => Promise<void>): Promise<void> {
		if (!degrees && !flipX && !flipY) return draw();
		const { ops } = this.ink;
		const angle = (-degrees * Math.PI) / 180;
		const cx = box.x + box.width / 2;
		const cy = this.height - box.y - box.height / 2;
		const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
		const [mx, my] = [flipX ? -1 : 1, flipY ? -1 : 1];
		const m = [cos * mx, sin * mx, -sin * my, cos * my];
		ops.push(`q ${m.map((v) => (Math.round(v * 1e6) / 1e6).toString()).join(" ")} ${f(cx - m[0] * cx - m[2] * cy)} ${f(cy - m[1] * cx - m[3] * cy)} cm`);
		await draw();
		this.ink.ops.push("Q");
	}

	private async group(node: Element, scene: Scene, frame: Frame, base: boolean, parent: Fill | null): Promise<void> {
		const properties = find(node, "grpSpPr");
		const xfrm = find(properties, "xfrm");
		const box = SlideWriter.box(xfrm, frame);
		const fill = readFill(fillNode(properties), scene.palette, scene.part, null, parent);
		if (!box) return this.tree(node, scene, frame, base, fill ?? parent);
		const off = find(xfrm, "chOff");
		const ext = find(xfrm, "chExt");
		const [cw, ch] = [num(ext, "cx"), num(ext, "cy")];
		const sx = cw ? box.width / cw : frame.sx;
		const sy = ch ? box.height / ch : frame.sy;
		const inner = { x: box.x - num(off, "x") * sx, y: box.y - num(off, "y") * sy, sx, sy };
		await this.turned(box, num(xfrm, "rot") / 60000, flag(xfrm, "flipH"), flag(xfrm, "flipV"), () => this.tree(node, scene, inner, base, fill ?? parent));
	}

	private look(sources: (Element | null)[], style: Element | null, scene: Scene, group: Fill | null): Look {
		const { palette, part } = scene;
		const { theme } = palette;
		let fill: Fill | null = null;
		for (const source of sources) {
			fill = readFill(fillNode(source), palette, part, null, group);
			if (fill) break;
		}
		const reference = (name: string) => {
			const node = find(style, name);
			return { index: num(node, "idx"), colour: readColour(kids(node)[0], palette) };
		};
		const area = reference("fillRef");
		if (!fill && area.index) fill = readFill((area.index > 1000 ? theme.backgrounds[area.index - 1001] : theme.fills[area.index - 1]) ?? null, palette, theme.part, area.colour?.hex);

		const own = sources.map((source) => find(source, "ln")).filter((ln): ln is Element => ln !== null);
		const edge = reference("lnRef");
		const usual = edge.index ? (theme.lines[edge.index - 1] ?? null) : null;
		let colour: Fill | null = null;
		for (const ln of own) {
			colour = readFill(fillNode(ln), palette, part);
			if (colour) break;
		}
		colour ??= usual && readFill(fillNode(usual), palette, theme.part, edge.colour?.hex);
		const flat = flatColour(colour);
		const all = usual ? [...own, usual] : own;
		const width = all.map((ln) => attr(ln, "w")).find((value) => value !== null);
		const pick = (path: string, name: string) => all.map((ln) => attr(find(ln, path), name)).find((value) => value !== null) ?? null;
		return { fill, line: flat && { colour: flat, width: Number(width ?? 9525) / EMU, dash: pick("prstDash", "val"), head: pick("headEnd", "type"), tail: pick("tailEnd", "type") } };
	}

	private async shape(node: Element, scene: Scene, frame: Frame, group: Fill | null): Promise<void> {
		const ph = placeholder(node);
		const inherited: Element[] = [];
		if (ph) {
			const [layout, master] = scene.parents.length > 1 ? scene.parents : [null, scene.parents[0] ?? null];
			const near = matching(ph, layout, true);
			const far = matching((near && placeholder(near)) ?? ph, master, false);
			inherited.push(...[near, far].filter((item): item is Element => item !== null));
		}
		const chain = [node, ...inherited];
		const properties = chain.map((item) => find(item, "spPr"));
		const xfrm = properties.map((item) => find(item, "xfrm")).find(Boolean) ?? null;
		const box = SlideWriter.box(xfrm, frame);
		if (!box) return;
		const body = find(node, "txBody");
		const picture = node.localName === "pic" ? find(node, "blipFill") : null;
		if (ph && !picture && !hasText(body)) return;

		const style = find(node, "style");
		const look = this.look(properties, style, scene, group);
		const outline = properties.find((item) => find(item, "prstGeom") ?? find(item, "custGeom")) ?? null;
		const geometry = shapeGeometry(outline, box.width, box.height);
		const rotation = num(xfrm, "rot") / 60000;
		const [flipX, flipY] = [flag(xfrm, "flipH"), flag(xfrm, "flipV")];
		await this.turned(box, rotation, flipX, flipY, async () => {
			if (picture) await this.paint(geometry, box, { fill: look.fill, line: null }, scene.number);
			await this.paint(geometry, box, picture ? { fill: readFill(picture, scene.palette, scene.part), line: look.line } : look, scene.number);
		});
		if (!body || !hasText(body)) return;

		const role = ph ? roleOf(ph) : null;
		const master = scene.parents[scene.parents.length - 1] ?? scene.part;
		const styles = find(master?.root, "txStyles");
		const lists: StyleChain = [
			...chain.map((item) => find(item, "txBody/lstStyle")),
			role === "title" ? find(styles, "titleStyle") : role === "body" ? find(styles, "bodyStyle") : find(styles, "otherStyle"),
			this.defaults,
		];
		const settings = chain.map((item) => find(item, "txBody/bodyPr")).filter((item): item is Element => item !== null);
		const colour = readColour(kids(find(style, "fontRef"))[0], scene.palette);
		await this.words(body, settings, lists, box, rotation + (flipY ? 180 : 0), colour, scene);
	}

	private async words(body: Element, settings: Element[], lists: StyleChain, box: TextBox, rotation: number, colour: Colour | null, scene: Scene): Promise<void> {
		const vertical = settings.map((item) => attr(item, "vert")).find((value) => value !== null) ?? "horz";
		const quarter = vertical === "vert270" ? 270 : vertical === "vert" || vertical === "eaVert" ? 90 : 0;
		const inner = quarter ? { x: box.x + (box.width - box.height) / 2, y: box.y + (box.height - box.width) / 2, width: box.height, height: box.width } : box;
		const own = num(settings[0], "rot") / 60000;
		const before = scene.links.length;
		await this.turned(inner, rotation + quarter + own, false, false, async () => scene.flow.draw(body, settings, lists, inner, colour, { pageHeight: this.height }));
		// Link areas cannot be turned with the text.
		if ((rotation + quarter + own) % 360) scene.links.length = before;
	}

	private path(commands: Command[], box: TextBox): string {
		const x = (v: number) => f(box.x + v);
		const y = (v: number) => f(this.height - box.y - v);
		return commands
			.map((c) => (c[0] === "Z" ? "h" : c[0] === "C" ? `${x(c[1])} ${y(c[2])} ${x(c[3])} ${y(c[4])} ${x(c[5])} ${y(c[6])} c` : `${x(c[1])} ${y(c[2])} ${c[0] === "M" ? "m" : "l"}`))
			.join(" ");
	}

	private async paint(geometry: Geometry, box: TextBox, look: Look, number: number): Promise<void> {
		const { ink } = this;
		const { fill, line } = look;
		for (const outline of geometry.outlines) {
			if (!outline.fill || !fill || fill.kind === "none") continue;
			const path = this.path(outline.commands, box);
			ink.ops.push("q");
			if (fill.kind === "solid") {
				if (fill.colour.alpha < 1) ink.opacity(fill.colour.alpha);
				ink.ops.push(`${rgb(fill.colour.hex)} rg ${path} f*`);
			} else if (fill.kind === "gradient") {
				const alpha = fill.stops.reduce((sum, stop) => sum + stop.colour.alpha, 0) / fill.stops.length;
				if (alpha < 0.99) ink.opacity(alpha);
				ink.ops.push(`${path} W* n /${ink.use("Shading", this.shading(fill, box))} sh`);
			} else {
				const drawn = await this.load(fill.path);
				if (!drawn) this.lost.add(number);
				else {
					const alpha = num(find(fill.blip, "alphaModFix"), "amt", 100000) / 100000;
					if (alpha < 1) ink.opacity(alpha);
					ink.ops.push(`${path} W* n`);
					const [l, t, r, b] = ["l", "t", "r", "b"].map((side) => num(fill.crop, side) / 100000);
					const width = box.width / Math.max(0.01, 1 - l - r);
					const height = box.height / Math.max(0.01, 1 - t - b);
					ink.image(drawn.ref, box.x - l * width, this.height - box.y - height + t * height, width, height);
				}
			}
			ink.ops.push("Q");
		}
		if (!line || line.width < 0) return;
		const width = Math.max(0.25, line.width);
		ink.ops.push("q");
		if (line.colour.alpha < 1) ink.opacity(line.colour.alpha);
		ink.ops.push(`${rgb(line.colour.hex)} RG ${f(width)} w`);
		const dash = DASHES[line.dash ?? ""];
		if (dash) ink.ops.push(`[${dash.map((v) => f(v * width)).join(" ")}] 0 d`);
		for (const outline of geometry.outlines) {
			if (!outline.stroke) continue;
			const commands = outline.commands.map((command) => [...command]) as Command[];
			const heads = geometry.open ? [this.head(commands, true, line.head, width), this.head(commands, false, line.tail, width)] : [];
			ink.ops.push(`${this.path(commands, box)} S`);
			for (const head of heads) if (head) ink.ops.push(`${rgb(line.colour.hex)} rg ${this.path(head, box)} f`);
		}
		ink.ops.push("Q");
	}

	/** Arrow head at the start or the end of a line. Shortens the line so that it does not show past the tip. */
	private head(commands: Command[], start: boolean, type: string | null, width: number): Command[] | null {
		if (!type || type === "none" || commands.length < 2) return null;
		const point = (command: Command) => command.slice(-2) as [number, number];
		const [tip, next] = start ? [commands[0], commands[1]] : [commands[commands.length - 1], commands[commands.length - 2]];
		if (tip[0] === "Z" || next[0] === "Z") return null;
		const [x, y] = point(tip);
		const curve = start ? next : tip;
		const [fx, fy] = curve[0] === "C" ? (start ? [curve[1], curve[2]] : [curve[3], curve[4]]) : point(next);
		const length = Math.hypot(x - fx, y - fy) || 1;
		const [dx, dy] = [(x - fx) / length, (y - fy) / length];
		const size = Math.max(4, width * 3);
		if (tip[0] !== "C") {
			const cut = Math.min(size * 0.8, length * 0.9);
			const target = (start ? commands[0] : commands[commands.length - 1]) as ["M" | "L", number, number];
			target[1] = x - dx * cut;
			target[2] = y - dy * cut;
		}
		const at = (back: number, side: number): [number, number] => [x - dx * back - dy * side, y - dy * back + dx * side];
		const [a, b] = [at(size, size / 2), at(size, -size / 2)];
		return [["M", x, y], ["L", ...a], ["L", ...b], ["Z"]];
	}

	private shading(fill: Extract<Fill, { kind: "gradient" }>, box: TextBox) {
		const { context } = this.ink.pdf;
		const colour = (hex: string) => [0, 2, 4].map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255);
		const stops = [...fill.stops];
		if (stops[0].at > 0) stops.unshift({ ...stops[0], at: 0 });
		if (stops[stops.length - 1].at < 1) stops.push({ ...stops[stops.length - 1], at: 1 });
		const parts = stops.slice(1).map((stop, i) => ({ FunctionType: 2, Domain: [0, 1], C0: colour(stops[i].colour.hex), C1: colour(stop.colour.hex), N: 1 }));
		const Function = { FunctionType: 3, Domain: [0, 1], Functions: parts, Bounds: stops.slice(1, -1).map((stop) => stop.at), Encode: parts.flatMap(() => [0, 1]) };
		const cx = box.x + box.width / 2;
		const cy = this.height - box.y - box.height / 2;
		if (fill.radial) return context.register(context.obj({ ShadingType: 3, ColorSpace: "DeviceRGB", Coords: [cx, cy, 0, cx, cy, Math.hypot(box.width, box.height) / 2], Function, Extend: [true, true] }));
		const angle = (fill.angle * Math.PI) / 180;
		const half = (Math.abs(box.width * Math.cos(angle)) + Math.abs(box.height * Math.sin(angle))) / 2;
		const [dx, dy] = [Math.cos(angle) * half, Math.sin(angle) * half];
		return context.register(context.obj({ ShadingType: 2, ColorSpace: "DeviceRGB", Coords: [cx - dx, cy + dy, cx + dx, cy - dy], Function, Extend: [true, true] }));
	}

	private async load(path: string): Promise<Drawn | null> {
		let drawn = this.pictures.get(path);
		if (drawn === undefined) {
			const bytes = this.pack.bytes(path);
			drawn = bytes ? await this.tools.picture(this.ink, bytes).catch(() => null) : null;
			this.pictures.set(path, drawn);
		}
		return drawn;
	}

	private async graphic(node: Element, scene: Scene, frame: Frame): Promise<void> {
		const box = SlideWriter.box(find(node, "xfrm"), frame);
		const data = find(node, "graphic/graphicData");
		if (!box || !data) return;
		const table = find(data, "tbl");
		if (table) return this.table(table, box, scene, frame);
		const kind = attr(data, "uri") ?? "";
		if (/diagram/i.test(kind)) {
			const drawing = this.diagram(data, scene);
			if (drawing) {
				const inner = { x: box.x, y: box.y, sx: frame.sx, sy: frame.sy };
				await this.tree(find(drawing.root, "spTree"), { ...scene, part: drawing, parents: [] }, inner, false);
				return;
			}
		}
		// Embedded objects keep a picture of themselves next to the object.
		const preview = drawables(find(data, "oleObj")).find((item) => item.localName === "pic");
		if (preview) return this.shape(preview, scene, frame, null);
		const chart = /chart/i.test(kind);
		(chart ? this.charts : this.lost).add(scene.number);
		const geometry = shapeGeometry(null, box.width, box.height);
		await this.paint(geometry, box, { fill: null, line: { colour: { hex: "9ca3af", alpha: 1 }, width: 0.75, dash: "dash", head: null, tail: null } }, scene.number);
		const label = chart ? "Chart not converted" : "Object not converted";
		const style = { size: Math.min(14, box.height / 2), colour: "6b7280" };
		this.ink.text(label, box.x + (box.width - this.ink.width(label, style)) / 2, this.height - box.y - box.height / 2 - style.size * 0.35, style);
	}

	/** SmartArt files hold a finished drawing next to the data it was made from. */
	private diagram(data: Element, scene: Scene): Part | null {
		const model = this.pack.part(scene.part?.rels.get(relId(find(data, "relIds"), "dm") ?? "")?.target ?? "");
		const link = kids(find(model?.root, "extLst")).map((item) => attr(find(item, "dataModelExt"), "relId")).find(Boolean);
		const rel = scene.part?.rels.get(link ?? "") ?? [...(scene.part?.rels.values() ?? [])].find((item) => item.type === "diagramDrawing");
		return rel ? this.pack.part(rel.target) : null;
	}

	private async table(table: Element, box: TextBox, scene: Scene, frame: Frame): Promise<void> {
		const { palette, part, flow } = scene;
		const settings = find(table, "tblPr");
		const id = find(settings, "tableStyleId")?.textContent?.trim().toLowerCase();
		const style = kids(this.tableStyles?.root).find((item) => attr(item, "styleId")?.toLowerCase() === id) ?? null;
		const widths = kids(find(table, "tblGrid")).map((column) => num(column, "w") * frame.sx);
		const rows = kids(table).filter((node) => node.localName === "tr");
		const heights = rows.map((row) => num(row, "h") * frame.sy);
		const lists: StyleChain = [this.defaults];

		const looks = (row: number, column: number): Element[] => {
			const names: string[] = [];
			const [first, last] = [flag(settings, "firstRow"), flag(settings, "lastRow")];
			if (first && row === 0) names.push("firstRow");
			if (last && row === rows.length - 1) names.push("lastRow");
			if (flag(settings, "firstCol") && column === 0) names.push("firstCol");
			if (flag(settings, "lastCol") && column === widths.length - 1) names.push("lastCol");
			if (!names.some((name) => /Row/.test(name)) && flag(settings, "bandRow")) names.push((row - (first ? 1 : 0)) % 2 ? "band2H" : "band1H");
			if (flag(settings, "bandCol")) names.push((column - (flag(settings, "firstCol") ? 1 : 0)) % 2 ? "band2V" : "band1V");
			return [...names, "wholeTbl"].map((name) => find(style, name)).filter((item): item is Element => item !== null);
		};
		const words = (row: number, column: number) => {
			const found = looks(row, column).map((item) => find(item, "tcTxStyle")).filter((item): item is Element => item !== null);
			const colour = found.map((item) => readColour(kids(item).find((child) => /Clr$/.test(child.localName)), palette)).find(Boolean) ?? null;
			const bold = found.some((item) => attr(item, "b") === "on");
			return { colour, bold };
		};
		const insets = (tc: Element) => ["marL", "marT", "marR", "marB"].map((name, i) => num(find(tc, "tcPr"), name, i % 2 ? 45720 : 91440) / EMU);

		// Rows grow until their text fits, as PowerPoint does.
		const cells = rows.flatMap((row, r) =>
			kids(row).filter((node) => node.localName === "tc").map((tc, c) => ({ tc, r, c, across: Math.max(1, num(tc, "gridSpan", 1)), down: Math.max(1, num(tc, "rowSpan", 1)), covered: flag(tc, "hMerge") || flag(tc, "vMerge") })),
		).filter((cell) => !cell.covered);
		const bold = this.bolder();
		for (const { tc, r, c, across, down } of cells) {
			const body = find(tc, "txBody");
			if (!body || down > 1) continue;
			const [l, t, right, b] = insets(tc);
			const width = widths.slice(c, c + across).reduce((sum, value) => sum + value, 0);
			const need = flow.measure(body, lists, Math.max(1, width - l - right), null, words(r, c).bold ? bold : null) + t + b;
			heights[r] = Math.max(heights[r], need);
		}
		const left = [0];
		for (const width of widths) left.push(left[left.length - 1] + width);
		const top = [0];
		for (const height of heights) top.push(top[top.length - 1] + height);

		const edges: { side: number; box: TextBox; line: Look["line"] }[] = [];
		for (const { tc, r, c, across, down } of cells) {
			const area = { x: box.x + left[c], y: box.y + top[r], width: left[Math.min(widths.length, c + across)] - left[c], height: top[Math.min(rows.length, r + down)] - top[r] };
			const own = find(tc, "tcPr");
			let fill = readFill(fillNode(own), palette, part);
			const layers = looks(r, c);
			for (const layer of layers) fill ??= readFill(fillNode(find(layer, "tcStyle/fill")), palette, part);
			const geometry = shapeGeometry(null, area.width, area.height);
			await this.paint(geometry, area, { fill, line: null }, scene.number);
			for (const [side, name] of ["L", "R", "T", "B"].entries()) {
				const ends = [c === 0, c + across >= widths.length, r === 0, r + down >= rows.length][side];
				const names = [ends ? ["left", "right", "top", "bottom"][side] : side < 2 ? "insideV" : "insideH"];
				const nodes = [find(own, `ln${name}`), ...layers.flatMap((layer) => names.map((item) => find(layer, `tcStyle/tcBdr/${item}/ln`)))].filter((item): item is Element => item !== null);
				const node = nodes.find((item) => fillNode(item));
				const colour = flatColour(readFill(fillNode(node), palette, part));
				if (colour && node) edges.push({ side, box: area, line: { colour, width: num(node, "w", 12700) / EMU, dash: attr(find(node, "prstDash"), "val"), head: null, tail: null } });
			}
			const body = find(tc, "txBody");
			if (body && hasText(body)) {
				const text = words(r, c);
				const settings = kids(tc).filter((item) => item.localName === "tcPr");
				flow.draw(body, settings, lists, area, text.colour, { insets: insets(tc), anchor: attr(own, "anchor") ?? "t", extra: text.bold ? bold : null, pageHeight: this.height });
			}
		}
		for (const { side, box: area, line } of edges) {
			const [w, h] = [area.width, area.height];
			const ends: [number, number, number, number] = side === 0 ? [0, 0, 0, h] : side === 1 ? [w, 0, w, h] : side === 2 ? [0, 0, w, 0] : [0, h, w, h];
			await this.paint({ outlines: [{ commands: [["M", ends[0], ends[1]], ["L", ends[2], ends[3]]], fill: false, stroke: true }], replaced: false, open: true }, area, { fill: null, line }, scene.number);
		}
	}

	/** A run property element that only says "bold", for the header row of a table style. */
	private bolder(): Element | null {
		return this.tools.parser.parseFromString('<defRPr b="1"/>', "application/xml").documentElement;
	}
}

function decodeSafe(url: string): string {
	try {
		return decodeURI(url);
	} catch {
		return url;
	}
}

export async function slidesToPdf(entries: Entries, tools: SlidesTools, options: SlidesOptions): Promise<{ bytes: Uint8Array; report: SlidesReport }> {
	const pack = new Package(entries, tools.parser);
	const deck = pack.main();
	const size = find(deck?.root, "sldSz");
	if (!deck || deck.root.localName !== "presentation" || !size) throw new PdfFileError("This file holds no slides that can be read. Open it in PowerPoint and save it again as .pptx.");
	const width = num(size, "cx") / EMU;
	const height = num(size, "cy") / EMU;
	const slides = kids(find(deck.root, "sldIdLst")).map((item) => pack.part(deck.rels.get(relId(item, "id") ?? "")?.target ?? "")).map((part, i) => ({ part, number: i + num(deck.root, "firstSlideNum", 1), order: i }));
	if (!slides.length) throw new PdfFileError("This presentation has no slides.");
	const chosen = new Set(options.pick(slides.length));
	const wanted = slides.filter(({ order }) => chosen.has(order));
	const visible = wanted.filter(({ part }) => part && (options.withHidden || flag(part.root, "show", true)));
	const hidden = wanted.filter(({ part }) => part && !flag(part.root, "show", true)).length;
	if (!visible.length) throw new PdfFileError(hidden ? "All chosen slides are hidden. Switch on \"Include hidden slides\" to convert them." : "The chosen slides are damaged and cannot be read.");

	const lib = await import("pdf-lib");
	const pdf: PDFDocument = await lib.PDFDocument.create();
	pdf.setTitle(options.title);
	const ink = await PageInk.create(pdf, lib, tools.files, tools.painter);
	const writer = new SlideWriter(pack, ink, tools, width, height, deck);
	for (const [i, { part, number }] of visible.entries()) {
		options.signal?.throwIfAborted();
		options.progress?.(i / visible.length, `Slide ${i + 1} of ${visible.length}`);
		await writer.slide(part as Part, number);
		if (i % 4 === 3) await new Promise((resolve) => setTimeout(resolve));
	}
	ink.finish();
	const sorted = (set: Set<number>) => [...set].sort((a, b) => a - b);
	return {
		bytes: await pdf.save(),
		report: { pages: visible.length, hidden: options.withHidden ? 0 : hidden, charts: sorted(writer.charts), pictures: sorted(writer.lost), replacedFonts: [...writer.replaced].sort(), scripts: ink.paintedScripts() },
	};
}
