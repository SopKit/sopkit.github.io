import { decodePDFRawStream, PDFArray, PDFBool, PDFDict, type PDFDocument, PDFHexString, PDFName, PDFNumber, type PDFObject, PDFRawStream, PDFRef, PDFString } from "pdf-lib";

/** Reads what a PDF is made of: fonts, colors, images, where its bytes go, and its technical details. */

export type ColorFamily = "RGB" | "CMYK" | "Gray" | "Spot" | "Lab" | "Other";
export type ColorUse = "text" | "drawings" | "images" | "gradients" | "comments and form fields";

export interface FontReport {
	name: string;
	type: string;
	embedded: boolean;
	/** Only the letters the document uses are inside. */
	subset: boolean;
	/** One of the 14 fonts every PDF reader brings along. */
	standard: boolean;
	/** False when letters have no known meaning, so copied or searched text comes out wrong. */
	readable: boolean;
	bytes: number;
	/** Pages with text in this font. Empty when it is only listed. */
	pages: number[];
}

export interface ColorReport {
	family: ColorFamily;
	label: string;
	uses: ColorUse[];
	pages: number[];
}

export interface ImageReport {
	width: number;
	height: number;
	color: string;
	bits: number;
	format: string;
	bytes: number;
	pages: number[];
	/** Pixels per inch at the largest size the picture is shown in, or null when it is never shown. */
	ppi: number | null;
}

export interface SizePart {
	name: string;
	bytes: number;
}

export interface PdfReport {
	bytes: number;
	pages: number;
	version: string;
	/** Laid out so that a browser can show page 1 before the rest has arrived. */
	fastWebView: "yes" | "no" | "broken";
	/** How often changes were appended to the end of the file. */
	appendedSaves: number;
	tagged: boolean;
	language: string;
	standards: string[];
	attachments: number;
	bookmarks: number;
	formFields: number;
	signatures: number;
	layers: number;
	hasJavaScript: boolean;
	annotations: [string, number][];
	sizes: { width: number; height: number; page: number }[];
	fonts: FontReport[];
	colors: ColorReport[];
	images: ImageReport[];
	parts: SizePart[];
}

const N = (name: string) => PDFName.of(name);
const nameOf = (value: PDFObject | undefined) => (value instanceof PDFName ? value.decodeText() : "");
const textOf = (value: PDFObject | undefined) => (value instanceof PDFString || value instanceof PDFHexString ? value.decodeText() : "");

type Look = (value: PDFObject | undefined) => PDFObject | undefined;
const dictOf = (value: PDFObject | undefined) => (value instanceof PDFDict ? value : value instanceof PDFRawStream ? value.dict : undefined);

/* ---------- Content streams ---------- */

type Operand = number | string;
/** Names keep their slash, so "/Red" and an operator cannot be mixed up. */
export type ContentHandler = (operator: string, operands: Operand[]) => void;

const isSpace = (byte: number) => byte === 32 || byte === 10 || byte === 13 || byte === 9 || byte === 12 || byte === 0;
const isDelimiter = (byte: number) => byte === 40 || byte === 41 || byte === 60 || byte === 62 || byte === 91 || byte === 93 || byte === 123 || byte === 125 || byte === 47 || byte === 37;

/** Calls `handle` for every operator of a page description. Strings and arrays are skipped, inline images arrive as "BI". */
export function scanContent(bytes: Uint8Array, handle: ContentHandler): void {
	let operands: Operand[] = [];
	let depth = 0;
	let at = 0;
	const { length } = bytes;
	const token = () => {
		let text = "";
		while (at < length && !isSpace(bytes[at]) && !isDelimiter(bytes[at])) text += String.fromCharCode(bytes[at++]);
		return text;
	};
	while (at < length) {
		const byte = bytes[at];
		if (isSpace(byte)) {
			at++;
		} else if (byte === 37) {
			while (at < length && bytes[at] !== 10 && bytes[at] !== 13) at++;
		} else if (byte === 40) {
			for (let open = 0; at < length; at++) {
				if (bytes[at] === 92) at++;
				else if (bytes[at] === 40) open++;
				else if (bytes[at] === 41 && --open === 0) break;
			}
			at++;
		} else if (byte === 60 && bytes[at + 1] === 60) {
			depth++;
			at += 2;
		} else if (byte === 62 && bytes[at + 1] === 62) {
			depth = Math.max(0, depth - 1);
			at += 2;
		} else if (byte === 60) {
			while (at < length && bytes[at] !== 62) at++;
			at++;
		} else if (byte === 91) {
			depth++;
			at++;
		} else if (byte === 93) {
			depth = Math.max(0, depth - 1);
			at++;
		} else if (byte === 47) {
			at++;
			const name = `/${token().replace(/#([\da-f]{2})/gi, (_, code) => String.fromCharCode(Number.parseInt(code, 16)))}`;
			if (depth === 0) operands.push(name);
		} else if (isDelimiter(byte)) {
			at++;
		} else {
			const word = token();
			if (/^[+-]?(\d+\.?\d*|\.\d+)/.test(word)) {
				if (depth === 0) operands.push(Number.parseFloat(word));
				continue;
			}
			if (word === "ID") {
				handle("BI", operands);
				operands = [];
				depth = 0;
				at = endOfInlineImage(bytes, at + 1);
				continue;
			}
			if (word === "BI") {
				operands = [];
				continue;
			}
			if (depth > 0) continue;
			if (word === "true" || word === "false" || word === "null") operands.push(word);
			else {
				handle(word, operands);
				operands = [];
			}
		}
	}
}

/** The picture data ends at "EI" between blanks, followed by something that reads like page description again. */
function endOfInlineImage(bytes: Uint8Array, from: number): number {
	for (let at = from; at < bytes.length - 1; at++) {
		if (bytes[at] !== 69 || bytes[at + 1] !== 73 || !isSpace(bytes[at - 1])) continue;
		if (at + 2 < bytes.length && !isSpace(bytes[at + 2])) continue;
		if (bytes.subarray(at + 2, at + 12).every((byte) => isSpace(byte) || (byte > 32 && byte < 127))) return at + 2;
	}
	return bytes.length;
}

/* ---------- Colors ---------- */

interface Space {
	family: ColorFamily;
	label: string;
}
const RGB: Space = { family: "RGB", label: "RGB" };
const CMYK: Space = { family: "CMYK", label: "CMYK" };
const GRAY: Space = { family: "Gray", label: "Gray or black" };
const PROCESS = new Set(["Cyan", "Magenta", "Yellow", "Black"]);

const DEVICE: Record<string, Space> = {
	DeviceRGB: RGB, RGB, DeviceCMYK: CMYK, CMYK, DeviceGray: GRAY, G: GRAY,
	CalRGB: { family: "RGB", label: "RGB (calibrated)" },
	CalGray: { family: "Gray", label: "Gray (calibrated)" },
	Lab: { family: "Lab", label: "Lab" },
};

/** Every separate color system inside a color space. A pattern color space has none of its own. */
function spacesOf(value: PDFObject | undefined, look: Look, named?: PDFDict, depth = 0): Space[] {
	const space = look(value);
	if (depth > 4 || !space) return [];
	if (space instanceof PDFName) {
		const key = space.decodeText();
		const own = named?.get(space);
		return own ? spacesOf(own, look, undefined, depth + 1) : DEVICE[key] ? [DEVICE[key]] : [];
	}
	if (!(space instanceof PDFArray)) return [];
	const kind = nameOf(look(space.get(0)));
	if (DEVICE[kind]) return [DEVICE[kind]];
	if (kind === "ICCBased") {
		const count = look(dictOf(look(space.get(1)))?.get(N("N")));
		const base = { 1: { ...GRAY, label: "Gray" }, 3: RGB, 4: CMYK }[count instanceof PDFNumber ? count.asNumber() : 0];
		return base ? [{ family: base.family, label: `${base.label} (with an ICC profile)` }] : [{ family: "Other", label: "ICC profile" }];
	}
	if (kind === "Indexed" || kind === "I") return spacesOf(space.get(1), look, named, depth + 1);
	if (kind === "Separation" || kind === "DeviceN") {
		const listed = look(space.get(1));
		const names = listed instanceof PDFArray ? listed.asArray().map((item) => nameOf(look(item))) : [nameOf(listed)];
		const spots = names.filter((name) => !PROCESS.has(name) && name !== "None" && name !== "");
		const found: Space[] = spots.map((name) => ({ family: "Spot", label: name === "All" ? "Registration color (all plates)" : `Spot color "${name}"` }));
		return names.some((name) => PROCESS.has(name)) ? [CMYK, ...found] : found;
	}
	return [];
}

/* ---------- The walk through the pages ---------- */

const PAINT: Record<string, "fill" | "stroke" | "both"> = { f: "fill", F: "fill", "f*": "fill", S: "stroke", s: "stroke", B: "both", "B*": "both", b: "both", "b*": "both" };
const SHOW = new Set(["Tj", "TJ", "'", '"']);

type Matrix = [number, number, number, number, number, number];
const multiply = (m: Matrix, n: Matrix): Matrix => [m[0] * n[0] + m[1] * n[2], m[0] * n[1] + m[1] * n[3], m[2] * n[0] + m[3] * n[2], m[2] * n[1] + m[3] * n[3], m[4] * n[0] + m[5] * n[2] + n[4], m[4] * n[1] + m[5] * n[3] + n[5]];

interface State {
	matrix: Matrix;
	fill: Space[];
	stroke: Space[];
	font: PDFDict | undefined;
	mode: number;
}

const FORMATS: Record<string, string> = { DCTDecode: "JPEG", DCT: "JPEG", JPXDecode: "JPEG 2000", CCITTFaxDecode: "Fax (CCITT)", CCF: "Fax (CCITT)", JBIG2Decode: "JBIG2", FlateDecode: "lossless (Flate)", Fl: "lossless (Flate)", LZWDecode: "lossless (LZW)", LZW: "lossless (LZW)", RunLengthDecode: "run length", RL: "run length" };
const STANDARD_FONTS = /^(Courier|Helvetica)(-(Bold|Oblique|BoldOblique))?$|^Times-(Roman|Bold|Italic|BoldItalic)$|^(Symbol|ZapfDingbats)$/;

function formatOf(filter: PDFObject | undefined, look: Look): string {
	const value = look(filter);
	const names = value instanceof PDFArray ? value.asArray().map((item) => nameOf(look(item))) : [nameOf(value)];
	return FORMATS[names[names.length - 1] ?? ""] ?? "uncompressed";
}

const wait = () => new Promise<void>((resolve) => setTimeout(resolve));

export async function analysePdf(pdf: PDFDocument, bytes: Uint8Array, options: { onProgress?: (percent: number) => void; signal?: AbortSignal } = {}): Promise<PdfReport> {
	const { context, catalog } = pdf;
	const look: Look = (value) => (value instanceof PDFRef ? context.lookup(value) : value);
	const pages = pdf.getPages();

	const fonts = new Map<PDFDict, Set<number>>();
	const colors = new Map<string, { space: Space; uses: Set<ColorUse>; pages: Set<number> }>();
	const images = new Map<PDFRawStream, { pages: Set<number>; ppi: number | null }>();
	const decoded = new Map<PDFRawStream, Uint8Array>();

	const read = (stream: PDFRawStream) => {
		let content = decoded.get(stream);
		if (!content) {
			try {
				content = decodePDFRawStream(stream).decode();
			} catch {
				content = new Uint8Array();
			}
			decoded.set(stream, content);
		}
		return content;
	};
	const addColors = (spaces: Space[], use: ColorUse, page: number) => {
		for (const space of spaces) {
			const entry = colors.get(space.label) ?? { space, uses: new Set(), pages: new Set() };
			entry.uses.add(use);
			entry.pages.add(page);
			colors.set(space.label, entry);
		}
	};

	/** `only` replaces the use for everything below a comment or form field. */
	const walk = (content: Uint8Array, resources: PDFDict | undefined, page: number, start: State, path: PDFRawStream[], only?: ColorUse) => {
		const section = (name: string) => dictOf(look(resources?.get(N(name))));
		const spaces = section("ColorSpace");
		for (const value of section("Font")?.values() ?? []) {
			const font = dictOf(look(value));
			if (font && !fonts.has(font)) fonts.set(font, new Set());
		}
		const paint = (list: Space[], use: ColorUse) => addColors(list, only ?? use, page);
		const patternSpaces = (name: Operand | undefined): Space[] | null => {
			const pattern = look(typeof name === "string" ? section("Pattern")?.get(N(name.slice(1))) : undefined);
			const dict = dictOf(pattern);
			if (!dict) return null;
			const shading = dictOf(look(dict.get(N("Shading"))));
			if (shading) return spacesOf(shading.get(N("ColorSpace")), look, spaces);
			if (pattern instanceof PDFRawStream && !path.includes(pattern) && path.length < 12) {
				walk(read(pattern), dictOf(look(dict.get(N("Resources")))) ?? resources, page, { ...state, matrix: [1, 0, 0, 1, 0, 0] }, [...path, pattern], only);
			}
			return [];
		};
		const setColor = (target: "fill" | "stroke", args: Operand[]) => {
			const last = args[args.length - 1];
			if (typeof last === "string") state[target] = patternSpaces(last) ?? state[target];
		};
		let state: State = { ...start };
		const saved: State[] = [];
		scanContent(content, (operator, args) => {
			switch (operator) {
				case "q":
					saved.push({ ...state });
					return;
				case "Q":
					state = saved.pop() ?? state;
					return;
				case "cm":
					if (args.length >= 6) state.matrix = multiply(args.slice(-6) as Matrix, state.matrix);
					return;
				case "rg":
					state.fill = [RGB];
					return;
				case "RG":
					state.stroke = [RGB];
					return;
				case "k":
					state.fill = [CMYK];
					return;
				case "K":
					state.stroke = [CMYK];
					return;
				case "g":
					state.fill = [GRAY];
					return;
				case "G":
					state.stroke = [GRAY];
					return;
				case "cs":
				case "CS":
					state[operator === "cs" ? "fill" : "stroke"] = typeof args[0] === "string" ? spacesOf(N(args[0].slice(1)), look, spaces) : [];
					return;
				case "scn":
					return setColor("fill", args);
				case "SCN":
					return setColor("stroke", args);
				case "Tr":
					state.mode = Number(args[0]) || 0;
					return;
				case "Tf":
					state.font = dictOf(look(typeof args[0] === "string" ? section("Font")?.get(N(args[0].slice(1))) : undefined));
					return;
				case "sh": {
					const shading = dictOf(look(typeof args[0] === "string" ? section("Shading")?.get(N(args[0].slice(1))) : undefined));
					return paint(spacesOf(shading?.get(N("ColorSpace")), look, spaces), "gradients");
				}
				case "BI": {
					const mask = args.indexOf("/IM");
					if (args[mask + 1] === "true" && mask >= 0) return paint(state.fill, "images");
					const at = args.findIndex((item) => item === "/CS" || item === "/ColorSpace");
					const space = at >= 0 ? args[at + 1] : undefined;
					return typeof space === "string" ? paint(spacesOf(N(space.slice(1)), look, spaces), "images") : undefined;
				}
				case "Do": {
					const object = look(typeof args[0] === "string" ? section("XObject")?.get(N(args[0].slice(1))) : undefined);
					if (!(object instanceof PDFRawStream)) return;
					if (nameOf(look(object.dict.get(N("Subtype")))) === "Form") {
						if (path.includes(object) || path.length >= 12) return;
						const own = look(object.dict.get(N("Matrix")));
						const matrix = own instanceof PDFArray && own.size() === 6 ? (own.asArray().map((item) => Number(look(item)?.toString()) || 0) as Matrix) : null;
						walk(read(object), dictOf(look(object.dict.get(N("Resources")))) ?? resources, page, matrix ? { ...state, matrix: multiply(matrix, state.matrix) } : state, [...path, object], only);
						return;
					}
					const entry = images.get(object) ?? { pages: new Set<number>(), ppi: null };
					entry.pages.add(page);
					const width = Number(look(object.dict.get(N("Width")))?.toString()) || 0;
					const inches = Math.hypot(state.matrix[0], state.matrix[1]) / 72;
					if (inches > 0 && width > 0) entry.ppi = Math.min(entry.ppi ?? Number.POSITIVE_INFINITY, width / inches);
					images.set(object, entry);
					if (look(object.dict.get(N("ImageMask"))) === PDFBool.True) paint(state.fill, "images");
					else paint(spacesOf(object.dict.get(N("ColorSpace")), look, spaces), "images");
					return;
				}
			}
			if (SHOW.has(operator)) {
				if (state.font) (fonts.get(state.font) ?? fonts.set(state.font, new Set()).get(state.font))?.add(page);
				// Mode 3 is invisible text, as OCR programs put behind a scan.
				const mode = state.mode % 4;
				if (mode === 0 || mode === 2) paint(state.fill, "text");
				if (mode === 1 || mode === 2) paint(state.stroke, "text");
				return;
			}
			const painted = PAINT[operator];
			if (painted === "fill" || painted === "both") paint(state.fill, "drawings");
			if (painted === "stroke" || painted === "both") paint(state.stroke, "drawings");
		});
	};

	const fresh = (): State => ({ matrix: [1, 0, 0, 1, 0, 0], fill: [GRAY], stroke: [GRAY], font: undefined, mode: 0 });
	const annotations = new Map<string, number>();
	const pageStreams = new Set<PDFObject>();
	const sizes: PdfReport["sizes"] = [];
	let rested = performance.now();
	for (const [index, page] of pages.entries()) {
		const number = index + 1;
		const crop = page.getCropBox();
		const turned = Math.abs(page.getRotation().angle % 180) === 90;
		const unit = Number(look(page.node.get(N("UserUnit")))?.toString()) || 1;
		const [width, height] = turned ? [crop.height, crop.width] : [crop.width, crop.height];
		sizes.push({ page: number, width: Math.abs(width) * unit, height: Math.abs(height) * unit });

		const contents = look(page.node.get(N("Contents")));
		const streams = (contents instanceof PDFArray ? contents.asArray().map(look) : [contents]).filter((item): item is PDFRawStream => item instanceof PDFRawStream);
		for (const stream of streams) pageStreams.add(stream);
		// Parts of one page are read as if they were a single stream: an operator may start in one and end in the next.
		const chunks = streams.map(read);
		const joined = new Uint8Array(chunks.reduce((sum, chunk) => sum + chunk.length + 1, 0));
		let at = 0;
		for (const chunk of chunks) {
			joined.set(chunk, at);
			at += chunk.length + 1;
			joined[at - 1] = 10;
		}
		for (const stream of streams) decoded.delete(stream);
		walk(joined, dictOf(look(page.node.getInheritableAttribute(N("Resources")))), number, fresh(), []);

		const notes = look(page.node.get(N("Annots")));
		for (const item of notes instanceof PDFArray ? notes.asArray() : []) {
			const note = dictOf(look(item));
			if (!note) continue;
			const kind = nameOf(look(note.get(N("Subtype")))) || "Unknown";
			if (kind !== "Popup") annotations.set(kind, (annotations.get(kind) ?? 0) + 1);
			const normal = look(dictOf(look(note.get(N("AP"))))?.get(N("N")));
			const state = look(note.get(N("AS")));
			const shown = normal instanceof PDFDict && state instanceof PDFName ? look(normal.get(state)) : normal;
			if (shown instanceof PDFRawStream) walk(read(shown), dictOf(look(shown.dict.get(N("Resources")))), number, fresh(), [shown], "comments and form fields");
		}
		if (performance.now() - rested > 60) {
			options.onProgress?.((number / pages.length) * 90);
			await wait();
			if (options.signal?.aborted) throw new Error("Cancelled.");
			rested = performance.now();
		}
	}

	/* ---------- Bytes ---------- */
	const roles = new Map<PDFObject, string>();
	const claim = (value: PDFObject | undefined, role: string) => {
		const stream = look(value);
		if (stream instanceof PDFRawStream) roles.set(stream, role);
	};
	const maskOf = new Map<PDFRawStream, PDFRawStream[]>();
	let signatures = 0;
	let hasJavaScript = false;
	const objects = context.enumerateIndirectObjects();
	const findScripts = (value: PDFObject | undefined, depth: number) => {
		const dict = dictOf(value);
		if (dict) {
			if (nameOf(look(dict.get(N("S")))) === "JavaScript") hasJavaScript = true;
			if (depth < 4 && !hasJavaScript) for (const child of dict.values()) findScripts(child, depth + 1);
		} else if (value instanceof PDFArray && depth < 4) for (const child of value.asArray()) findScripts(child, depth + 1);
	};
	for (const [, object] of objects) {
		findScripts(object, 0);
		const dict = dictOf(object);
		if (!dict) continue;
		const type = nameOf(look(dict.get(N("Type"))));
		const subtype = nameOf(look(dict.get(N("Subtype"))));
		if (dict.has(N("ByteRange")) && dict.has(N("Contents"))) signatures++;
		if (type === "Font") claim(dict.get(N("ToUnicode")), "Fonts");
		if (type === "Font" && subtype === "Type3") for (const glyph of dictOf(look(dict.get(N("CharProcs"))))?.values() ?? []) claim(glyph, "Fonts");
		for (const key of ["FontFile", "FontFile2", "FontFile3"]) claim(dict.get(N(key)), "Fonts");
		if (dict.has(N("EF"))) for (const file of dictOf(look(dict.get(N("EF"))))?.values() ?? []) claim(file, "Attached files");
		if (object instanceof PDFRawStream && subtype === "Image") {
			const masks = [look(dict.get(N("SMask"))), look(dict.get(N("Mask")))].filter((mask): mask is PDFRawStream => mask instanceof PDFRawStream);
			if (masks.length) maskOf.set(object, masks);
		}
		for (const value of dict.values()) {
			const space = look(value);
			if (space instanceof PDFArray && nameOf(look(space.get(0))) === "ICCBased") claim(space.get(1), "Color profiles");
		}
	}
	for (const [, object] of objects) {
		if (object instanceof PDFArray && object.size() > 1 && nameOf(look(object.get(0))) === "ICCBased") claim(object.get(1), "Color profiles");
	}
	const masks = new Set([...maskOf.values()].flat());
	const totals = new Map<string, number>();
	const pictures: ImageReport[] = [];
	for (const [, object] of objects) {
		if (!(object instanceof PDFRawStream)) continue;
		const { dict } = object;
		const type = nameOf(look(dict.get(N("Type"))));
		const subtype = nameOf(look(dict.get(N("Subtype"))));
		const size = object.getContentsSize();
		const role =
			roles.get(object) ??
			(subtype === "Image" ? "Images" : type === "Metadata" ? "Metadata" : type === "EmbeddedFile" ? "Attached files" : pageStreams.has(object) || subtype === "Form" || dict.has(N("PatternType")) ? "Text and drawings" : "Other data");
		totals.set(role, (totals.get(role) ?? 0) + size);
		if (role !== "Images" || masks.has(object)) continue;
		const seen = images.get(object);
		const stencil = look(dict.get(N("ImageMask"))) === PDFBool.True;
		const spaces = spacesOf(dict.get(N("ColorSpace")), look);
		const format = formatOf(dict.get(N("Filter")), look);
		const palette = look(dict.get(N("ColorSpace")));
		pictures.push({
			width: Number(look(dict.get(N("Width")))?.toString()) || 0,
			height: Number(look(dict.get(N("Height")))?.toString()) || 0,
			color: stencil ? "One-color stencil" : spaces.length ? `${spaces.map(({ label }) => label.replace("Gray or black", "Gray")).join(" + ")}${palette instanceof PDFArray && nameOf(look(palette.get(0))) === "Indexed" ? ", palette" : ""}` : format === "JPEG 2000" ? "Set inside the JPEG 2000 data" : "Not stated",
			bits: stencil ? 1 : Number(look(dict.get(N("BitsPerComponent")))?.toString()) || 8,
			format,
			bytes: size + (maskOf.get(object) ?? []).reduce((sum, mask) => sum + mask.getContentsSize(), 0),
			pages: [...(seen?.pages ?? [])].sort((a, b) => a - b),
			ppi: seen?.ppi ? Math.round(seen.ppi) : null,
		});
	}
	const known = [...totals.values()].reduce((sum, value) => sum + value, 0);
	const parts = [...totals]
		.map(([name, size]) => ({ name, bytes: size }))
		.sort((a, b) => b.bytes - a.bytes);
	if (bytes.length > known) parts.push({ name: "File structure", bytes: bytes.length - known });

	/* ---------- Details ---------- */
	const head = new TextDecoder("latin1").decode(bytes.subarray(0, 2048));
	const written = /%PDF-(\d\.\d)/.exec(head)?.[1] ?? "";
	const raised = nameOf(look(catalog.get(N("Version"))));
	const linear = /\/Linearized\s+[\d.]+/.test(head);
	const declared = Number(/\/L\s+(\d+)/.exec(head)?.[1]);
	const fastWebView = !linear ? "no" : declared === bytes.length ? "yes" : "broken";
	const xmp = look(catalog.get(N("Metadata")));
	const metadata = xmp instanceof PDFRawStream ? new TextDecoder().decode(read(xmp)) : "";
	const tag = (name: string) => new RegExp(`${name}(?:=["']|>)([^"'<]+)`).exec(metadata)?.[1]?.trim();
	const standards: string[] = [];
	const part = tag("pdfaid:part");
	if (part) standards.push(`PDF/A-${part}${(tag("pdfaid:conformance") ?? "").toLowerCase()}`);
	if (tag("pdfuaid:part")) standards.push(`PDF/UA-${tag("pdfuaid:part")}`);
	const print = tag("pdfxid:GTS_PDFXVersion") ?? tag("pdfx:GTS_PDFXVersion") ?? textOf(look(dictOf(look(context.trailerInfo.Info))?.get(N("GTS_PDFXVersion"))));
	if (print) standards.push(print);

	const names = dictOf(look(catalog.get(N("Names"))));
	const countNames = (node: PDFDict | undefined, depth = 0): number => {
		if (!node || depth > 20) return 0;
		const own = look(node.get(N("Names")));
		const kids = look(node.get(N("Kids")));
		return (own instanceof PDFArray ? Math.floor(own.size() / 2) : 0) + (kids instanceof PDFArray ? kids.asArray().reduce((sum, kid) => sum + countNames(dictOf(look(kid)), depth + 1), 0) : 0);
	};
	const countOutline = (first: PDFObject | undefined): number => {
		let total = 0;
		const seen = new Set<PDFDict>();
		const queue = [dictOf(look(first))];
		while (queue.length) {
			let item = queue.pop();
			while (item && !seen.has(item)) {
				seen.add(item);
				total++;
				queue.push(dictOf(look(item.get(N("First")))));
				item = dictOf(look(item.get(N("Next"))));
			}
		}
		return total;
	};
	const form = dictOf(look(catalog.get(N("AcroForm"))));
	const countFields = (list: PDFObject | undefined, depth = 0): number => {
		const fields = look(list);
		if (!(fields instanceof PDFArray) || depth > 12) return 0;
		return fields.asArray().reduce((sum, item) => {
			const field = dictOf(look(item));
			const kids = look(field?.get(N("Kids")));
			const nested = kids instanceof PDFArray && kids.asArray().some((kid) => dictOf(look(kid))?.has(N("T")));
			return sum + (nested ? countFields(kids, depth + 1) : field ? 1 : 0);
		}, 0);
	};
	const layers = look(dictOf(look(catalog.get(N("OCProperties"))))?.get(N("OCGs")));
	options.onProgress?.(100);

	return {
		bytes: bytes.length,
		pages: pages.length,
		version: raised && raised > written ? raised : written || "unknown",
		fastWebView,
		appendedSaves: Math.max(0, countOf(bytes, "startxref") - (linear ? 2 : 1)),
		tagged: look(dictOf(look(catalog.get(N("MarkInfo"))))?.get(N("Marked"))) === PDFBool.True,
		language: textOf(look(catalog.get(N("Lang")))),
		standards,
		attachments: countNames(dictOf(look(names?.get(N("EmbeddedFiles"))))) + (annotations.get("FileAttachment") ?? 0),
		bookmarks: countOutline(dictOf(look(catalog.get(N("Outlines"))))?.get(N("First"))),
		formFields: countFields(form?.get(N("Fields"))),
		signatures,
		layers: layers instanceof PDFArray ? layers.size() : 0,
		hasJavaScript: hasJavaScript || Boolean(names?.has(N("JavaScript"))),
		annotations: [...annotations].sort((a, b) => b[1] - a[1]),
		sizes,
		fonts: describeFonts(fonts, look),
		colors: [...colors.values()]
			.map(({ space, uses, pages: on }) => ({ ...space, uses: [...uses], pages: [...on].sort((a, b) => a - b) }))
			.sort((a, b) => b.pages.length - a.pages.length || (a.label < b.label ? -1 : 1)),
		images: pictures.sort((a, b) => b.bytes - a.bytes),
		parts,
	};
}

function countOf(bytes: Uint8Array, word: string): number {
	const codes = Array.from(word, (char) => char.charCodeAt(0));
	let total = 0;
	for (let at = bytes.indexOf(codes[0]); at >= 0; at = bytes.indexOf(codes[0], at + 1)) if (codes.every((code, index) => bytes[at + index] === code)) total++;
	return total;
}

function describeFonts(fonts: Map<PDFDict, Set<number>>, look: Look): FontReport[] {
	const merged = new Map<string, FontReport & { files: Set<PDFObject>; on: Set<number> }>();
	for (const [font, on] of fonts) {
		const kind = nameOf(look(font.get(N("Subtype"))));
		const children = look(font.get(N("DescendantFonts")));
		const child = children instanceof PDFArray ? dictOf(look(children.get(0))) : undefined;
		const descriptor = dictOf(look((child ?? font).get(N("FontDescriptor"))));
		const file = ["FontFile", "FontFile2", "FontFile3"].map((key) => look(descriptor?.get(N(key)))).find((item): item is PDFRawStream => item instanceof PDFRawStream);
		const full = nameOf(look(font.get(N("BaseFont")))) || nameOf(look(font.get(N("Name"))));
		const subset = /^[A-Z]{6}\+/.test(full);
		const drawn = kind === "Type3";
		const program = file ? nameOf(look(file.dict.get(N("Subtype")))) : "";
		const inner = nameOf(look(child?.get(N("Subtype"))));
		const type = drawn ? "Type 3 (drawn letters)" : program === "OpenType" ? "OpenType" : inner === "CIDFontType2" || kind === "TrueType" ? "TrueType" : inner === "CIDFontType0" ? "Type 1 (CID)" : "Type 1";
		const name = full.replace(/^[A-Z]{6}\+/, "") || "(no name)";
		const embedded = drawn || Boolean(file);
		const encoding = look(font.get(N("Encoding")));
		const readable = font.has(N("ToUnicode")) || (kind === "Type0" ? !(encoding instanceof PDFName && encoding.decodeText().startsWith("Identity")) : !drawn);
		const key = [name, type, embedded, subset, readable].join("|");
		const entry = merged.get(key) ?? { name, type, embedded, subset, standard: STANDARD_FONTS.test(name), readable, bytes: 0, pages: [], files: new Set(), on: new Set() };
		if (file && !entry.files.has(file)) {
			entry.files.add(file);
			entry.bytes += file.getContentsSize();
		}
		for (const page of on) entry.on.add(page);
		merged.set(key, entry);
	}
	return [...merged.values()]
		.map(({ files: _files, on, ...font }) => ({ ...font, pages: [...on].sort((a, b) => a - b) }))
		.sort((a, b) => b.pages.length - a.pages.length || (a.name < b.name ? -1 : 1));
}
