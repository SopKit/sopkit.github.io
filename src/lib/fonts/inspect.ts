import { unzlibSync } from "fflate";

/**
 * Reads what a font file says about itself: TTF, OTF, WOFF and, where the browser can unpack Brotli, WOFF2.
 * Table layouts follow the OpenType specification; WOFF and WOFF2 containers follow the W3C recommendations.
 */

export interface FontAxis {
	tag: string;
	name: string;
	min: number;
	normal: number;
	max: number;
}

export interface FontInfo {
	format: "TrueType (TTF)" | "OpenType (OTF)" | "WOFF" | "WOFF2" | "Font collection";
	/** Number of fonts in a collection; only the first one is read. */
	fonts: number;
	outlines: "TrueType" | "CFF" | "CFF2" | "none";
	family: string;
	style: string;
	fullName: string;
	postscriptName: string;
	version: string;
	copyright: string;
	designer: string;
	maker: string;
	license: string;
	licenseUrl: string;
	weight: number | null;
	width: number | null;
	italic: boolean;
	monospace: boolean;
	glyphs: number;
	/** Code points the font has a glyph for, in order. */
	characters: number[];
	unitsPerEm: number;
	ascender: number;
	descender: number;
	lineGap: number;
	xHeight: number | null;
	capHeight: number | null;
	embedding: string;
	axes: FontAxis[];
	instances: string[];
	features: string[];
	color: boolean;
}

export class BrotliMissing extends Error {}

type Unpack = (data: Uint8Array) => Promise<Uint8Array>;

const WOFF2_TAGS = "cmap head hhea hmtx maxp name OS/2 post cvt_ fpgm glyf loca prep CFF_ VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB EBSC JSTF MATH CBDT CBLC COLR CPAL SVG_ sbix acnt avar bdat bloc bsln cvar fdsc feat fmtx fvar gvar hsty just lcar mort morx opbd prop trak Zapf Silf Glat Gloc Feat Sill".split(" ").map((tag) => tag.replace("_", " "));

const view = (data: Uint8Array) => new DataView(data.buffer, data.byteOffset, data.byteLength);
const tagAt = (data: DataView, offset: number) => String.fromCharCode(data.getUint8(offset), data.getUint8(offset + 1), data.getUint8(offset + 2), data.getUint8(offset + 3));

async function browserBrotli(data: Uint8Array): Promise<Uint8Array> {
	let stream: DecompressionStream;
	try {
		stream = new DecompressionStream("brotli" as CompressionFormat);
	} catch {
		throw new BrotliMissing("This browser cannot unpack WOFF2, so only the preview is shown. Open the TTF, OTF or WOFF version of the font for its details.");
	}
	return new Uint8Array(await new Response(new Blob([data as BlobPart]).stream().pipeThrough(stream)).arrayBuffer());
}

type Tables = Map<string, DataView>;

function sfntTables(file: Uint8Array, start: number): Tables {
	const data = view(file);
	const tables: Tables = new Map();
	const count = data.getUint16(start + 4);
	for (let index = 0; index < count; index += 1) {
		const record = start + 12 + index * 16;
		const offset = data.getUint32(record + 8);
		tables.set(tagAt(data, record), view(file.subarray(offset, offset + data.getUint32(record + 12))));
	}
	return tables;
}

function woffTables(file: Uint8Array): Tables {
	const data = view(file);
	const tables: Tables = new Map();
	for (let index = 0; index < data.getUint16(12); index += 1) {
		const record = 44 + index * 20;
		const [offset, packed, size] = [data.getUint32(record + 4), data.getUint32(record + 8), data.getUint32(record + 12)];
		const part = file.subarray(offset, offset + packed);
		tables.set(tagAt(data, record), view(packed < size ? unzlibSync(part) : part));
	}
	return tables;
}

async function woff2Tables(file: Uint8Array, unpack: Unpack): Promise<Tables> {
	const data = view(file);
	if (tagAt(data, 4) === "ttcf") throw new Error("This is a WOFF2 font collection, which this tool does not read.");
	const count = data.getUint16(12);
	let position = 48;
	const base128 = () => {
		let value = 0;
		for (let index = 0; index < 5; index += 1) {
			const byte = data.getUint8(position++);
			value = value * 128 + (byte & 127);
			if (byte < 128) return value;
		}
		throw new Error("The WOFF2 table list is damaged.");
	};
	const entries: { tag: string; length: number; changed: boolean }[] = [];
	for (let index = 0; index < count; index += 1) {
		const flags = data.getUint8(position++);
		let tag = WOFF2_TAGS[flags & 63];
		if (!tag) {
			tag = tagAt(data, position);
			position += 4;
		}
		const version = flags >> 6;
		const changed = tag === "glyf" || tag === "loca" ? version !== 3 : version !== 0;
		const original = base128();
		entries.push({ tag, changed, length: changed ? base128() : original });
	}
	const body = await unpack(file.subarray(position, position + data.getUint32(20)));
	const tables: Tables = new Map();
	let offset = 0;
	for (const { tag, length, changed } of entries) {
		// Outlines are stored in another shape. Their presence is all that is needed here.
		tables.set(tag, changed ? view(new Uint8Array()) : view(body.subarray(offset, offset + length)));
		offset += length;
	}
	return tables;
}

function readNames(table: DataView | undefined) {
	const names = new Map<number, string>();
	if (!table) return names;
	const best = new Map<number, number>();
	const storage = table.getUint16(4);
	for (let index = 0; index < table.getUint16(2); index += 1) {
		const record = 6 + index * 12;
		const [platform, encoding, language, id, length, offset] = [0, 2, 4, 6, 8, 10].map((step) => table.getUint16(record + step));
		// English for Windows first, then other Unicode records, then the old Mac Roman ones.
		const score = platform === 3 && language === 0x409 ? 4 : platform === 0 ? 3 : platform === 3 ? 2 : platform === 1 && encoding === 0 && language === 0 ? 1 : 0;
		if (score === 0 || score <= (best.get(id) ?? 0) || storage + offset + length > table.byteLength) continue;
		const bytes = new Uint8Array(table.buffer, table.byteOffset + storage + offset, length);
		const text = new TextDecoder(platform === 1 ? "macintosh" : "utf-16be").decode(bytes).replace(/\0/g, "").trim();
		if (!text) continue;
		names.set(id, text);
		best.set(id, score);
	}
	return names;
}

function readCharacters(table: DataView | undefined): number[] {
	if (!table) return [];
	const found = new Set<number>();
	const seen = new Set<number>();
	for (let index = 0; index < table.getUint16(2); index += 1) {
		const [platform, encoding, start] = [table.getUint16(4 + index * 8), table.getUint16(6 + index * 8), table.getUint32(8 + index * 8)];
		if (seen.has(start) || !(platform === 0 || (platform === 3 && [0, 1, 10].includes(encoding)))) continue;
		seen.add(start);
		const format = table.getUint16(start);
		if (format === 12) {
			for (let group = 0; group < table.getUint32(start + 12); group += 1) {
				const [first, last, glyph] = [0, 4, 8].map((step) => table.getUint32(start + 16 + group * 12 + step));
				for (let code = first; code <= last && code <= 0x10ffff; code += 1) if (glyph + code - first !== 0) found.add(code);
			}
		} else if (format === 4) {
			const segments = table.getUint16(start + 6) / 2;
			const [ends, starts] = [start + 14, start + 16 + segments * 2];
			const [deltas, ranges] = [starts + segments * 2, starts + segments * 4];
			for (let segment = 0; segment < segments; segment += 1) {
				const [first, last] = [table.getUint16(starts + segment * 2), table.getUint16(ends + segment * 2)];
				const [delta, range] = [table.getUint16(deltas + segment * 2), table.getUint16(ranges + segment * 2)];
				for (let code = first; code <= last && code !== 0xffff; code += 1) {
					const at = ranges + segment * 2 + range + (code - first) * 2;
					const raw = range === 0 ? code : at + 1 < table.byteLength ? table.getUint16(at) : 0;
					if (range === 0 ? (raw + delta) & 0xffff : raw !== 0 && ((raw + delta) & 0xffff) !== 0) found.add(code);
				}
			}
		}
	}
	return [...found].sort((a, b) => a - b);
}

/** Embedding permission bits of OS/2.fsType. */
function embeddingText(bits: number): string {
	const level = bits & 2 ? "Restricted: must not be embedded without permission of the owner" : bits & 4 ? "Preview and print: documents may carry it for viewing and printing" : bits & 8 ? "Editable: documents may carry it for viewing and editing" : "Installable: no embedding limits set";
	return `${level}${bits & 0x100 ? "; no subsetting" : ""}${bits & 0x200 ? "; bitmaps only" : ""}`;
}

const AXIS_NAMES: Record<string, string> = { wght: "Weight", wdth: "Width", slnt: "Slant", ital: "Italic", opsz: "Optical size" };

export async function readFont(file: Uint8Array, unpack: Unpack = browserBrotli): Promise<FontInfo> {
	if (file.byteLength < 12) throw new Error("This file is too short to be a font.");
	const data = view(file);
	const signature = tagAt(data, 0);
	let format: FontInfo["format"];
	let fonts = 1;
	let tables: Tables;
	try {
		if (signature === "wOFF") [format, tables] = ["WOFF", woffTables(file)];
		else if (signature === "wOF2") [format, tables] = ["WOFF2", await woff2Tables(file, unpack)];
		else if (signature === "ttcf") {
			fonts = data.getUint32(8);
			[format, tables] = ["Font collection", sfntTables(file, data.getUint32(12))];
		} else if (signature === "OTTO") [format, tables] = ["OpenType (OTF)", sfntTables(file, 0)];
		else if (data.getUint32(0) === 0x00010000 || signature === "true") [format, tables] = ["TrueType (TTF)", sfntTables(file, 0)];
		else throw new Error("not a font");
	} catch (error) {
		if (error instanceof BrotliMissing) throw error;
		throw new Error(error instanceof Error && error.message.startsWith("This is a WOFF2") ? error.message : "This is not a TTF, OTF, WOFF or WOFF2 font, or the file is damaged.");
	}

	try {
		const names = readNames(tables.get("name"));
		const name = (...ids: number[]) => ids.map((id) => names.get(id)).find(Boolean) ?? "";
		const [os2, head, hhea, post, fvar] = ["OS/2", "head", "hhea", "post", "fvar"].map((tag) => tables.get(tag));
		const axes: FontAxis[] = [];
		const instances: string[] = [];
		if (fvar) {
			const [start, count, size, named, instanceSize] = [fvar.getUint16(4), fvar.getUint16(8), fvar.getUint16(10), fvar.getUint16(12), fvar.getUint16(14)];
			for (let index = 0; index < count; index += 1) {
				const at = start + index * size;
				const tag = tagAt(fvar, at);
				const [min, normal, max] = [4, 8, 12].map((step) => Math.round((fvar.getInt32(at + step) / 65536) * 1000) / 1000);
				axes.push({ tag, name: names.get(fvar.getUint16(at + 18)) || AXIS_NAMES[tag] || tag, min, normal, max });
			}
			for (let index = 0; index < named; index += 1) {
				const label = names.get(fvar.getUint16(start + count * size + index * instanceSize));
				if (label) instances.push(label);
			}
		}
		const features = new Set<string>();
		for (const tag of ["GSUB", "GPOS"]) {
			const table = tables.get(tag);
			if (!table?.byteLength) continue;
			const list = table.getUint16(6);
			for (let index = 0; index < table.getUint16(list); index += 1) features.add(tagAt(table, list + 2 + index * 6));
		}
		const os2Version = os2?.getUint16(0) ?? 0;
		return {
			format,
			fonts,
			outlines: tables.has("glyf") ? "TrueType" : tables.has("CFF2") ? "CFF2" : tables.has("CFF ") ? "CFF" : "none",
			family: name(16, 1),
			style: name(17, 2),
			fullName: name(4),
			postscriptName: name(6),
			version: name(5),
			copyright: name(0),
			designer: name(9),
			maker: name(8),
			license: name(13),
			licenseUrl: name(14),
			weight: os2 ? os2.getUint16(4) : null,
			width: os2 ? os2.getUint16(6) : null,
			italic: os2 ? (os2.getUint16(62) & 0x201) !== 0 : head ? (head.getUint16(44) & 2) !== 0 : false,
			monospace: post ? post.getUint32(12) !== 0 : false,
			glyphs: tables.get("maxp")?.getUint16(4) ?? 0,
			characters: readCharacters(tables.get("cmap")),
			unitsPerEm: head?.getUint16(18) ?? 1000,
			ascender: hhea?.getInt16(4) ?? 0,
			descender: hhea?.getInt16(6) ?? 0,
			lineGap: hhea?.getInt16(8) ?? 0,
			xHeight: os2 && os2Version >= 2 && os2.byteLength >= 90 ? os2.getInt16(86) : null,
			capHeight: os2 && os2Version >= 2 && os2.byteLength >= 90 ? os2.getInt16(88) : null,
			embedding: os2 ? embeddingText(os2.getUint16(8)) : "not stated",
			axes,
			instances,
			features: [...features].sort(),
			color: ["COLR", "SVG ", "sbix", "CBDT"].some((tag) => tables.has(tag)),
		};
	} catch {
		throw new Error("The font opens, but one of its tables is damaged, so its details cannot be read.");
	}
}

/** Blocks of the Unicode standard, with the names it gives them. */
const BLOCKS: [name: string, first: number, last: number][] = [
	["Basic Latin", 0x20, 0x7e],
	["Latin-1 Supplement", 0xa0, 0xff],
	["Latin Extended-A", 0x100, 0x17f],
	["Latin Extended-B", 0x180, 0x24f],
	["Combining Diacritical Marks", 0x300, 0x36f],
	["Greek and Coptic", 0x370, 0x3ff],
	["Cyrillic", 0x400, 0x4ff],
	["Armenian", 0x530, 0x58f],
	["Hebrew", 0x590, 0x5ff],
	["Arabic", 0x600, 0x6ff],
	["Devanagari", 0x900, 0x97f],
	["Bengali", 0x980, 0x9ff],
	["Gurmukhi", 0xa00, 0xa7f],
	["Gujarati", 0xa80, 0xaff],
	["Oriya", 0xb00, 0xb7f],
	["Tamil", 0xb80, 0xbff],
	["Telugu", 0xc00, 0xc7f],
	["Kannada", 0xc80, 0xcff],
	["Malayalam", 0xd00, 0xd7f],
	["Sinhala", 0xd80, 0xdff],
	["Thai", 0xe00, 0xe7f],
	["Georgian", 0x10a0, 0x10ff],
	["Hangul Syllables", 0xac00, 0xd7a3],
	["Latin Extended Additional", 0x1e00, 0x1eff],
	["Greek Extended", 0x1f00, 0x1fff],
	["General Punctuation", 0x2000, 0x206f],
	["Superscripts and Subscripts", 0x2070, 0x209f],
	["Currency Symbols", 0x20a0, 0x20cf],
	["Letterlike Symbols", 0x2100, 0x214f],
	["Number Forms", 0x2150, 0x218f],
	["Arrows", 0x2190, 0x21ff],
	["Mathematical Operators", 0x2200, 0x22ff],
	["Box Drawing", 0x2500, 0x257f],
	["Geometric Shapes", 0x25a0, 0x25ff],
	["Miscellaneous Symbols", 0x2600, 0x26ff],
	["Hiragana", 0x3040, 0x309f],
	["Katakana", 0x30a0, 0x30ff],
	["CJK Unified Ideographs", 0x4e00, 0x9fff],
	["Private Use Area", 0xe000, 0xf8ff],
	["Alphabetic Presentation Forms", 0xfb00, 0xfb4f],
	["Emoticons", 0x1f600, 0x1f64f],
];

export interface Coverage {
	name: string;
	/** Characters of the block that the font has. */
	has: number[];
	/** Characters Unicode defines in the block. */
	of: number;
}

export function coverage(characters: number[]): Coverage[] {
	const all = new Set(characters);
	const result: Coverage[] = [];
	for (const [name, first, last] of BLOCKS) {
		const has: number[] = [];
		let of = 0;
		for (let code = first; code <= last; code += 1) {
			if (all.has(code)) has.push(code);
			if (all.has(code) || !/\p{Cn}/u.test(String.fromCodePoint(code))) of += 1;
		}
		if (has.length > 0) result.push({ name, has, of });
	}
	return result;
}

export function missingFrom(text: string, characters: number[]): string[] {
	const all = new Set(characters);
	return [...new Set(text)].filter((character) => !/[\s\p{Cc}\p{Cf}\p{Mn}]/u.test(character) && !all.has(character.codePointAt(0) as number));
}

const quoted = (text: string) => `"${text.replace(/[\\"]/g, "\\$&").replace(/[\n\r]/g, " ")}"`;

/** An @font-face rule that matches what the file contains. */
export function fontFaceRule(info: Pick<FontInfo, "family" | "weight" | "italic" | "axes" | "format">, fileName: string): string {
	const axis = (tag: string) => info.axes.find((entry) => entry.tag === tag);
	const [weight, width, slant] = [axis("wght"), axis("wdth"), axis("slnt")];
	const kind = { WOFF: "woff", WOFF2: "woff2", "OpenType (OTF)": "opentype", "TrueType (TTF)": "truetype", "Font collection": "collection" }[info.format];
	return [
		"@font-face {",
		`  font-family: ${quoted(info.family || fileName.replace(/\.\w+$/, ""))};`,
		`  src: url(${quoted(encodeURI(fileName))}) format("${kind}");`,
		`  font-weight: ${weight ? `${weight.min} ${weight.max}` : (info.weight ?? 400)};`,
		width ? `  font-stretch: ${width.min}% ${width.max}%;` : "",
		`  font-style: ${slant && slant.min !== slant.max ? `oblique ${-slant.max}deg ${-slant.min}deg` : info.italic ? "italic" : "normal"};`,
		"  font-display: swap;",
		"}",
	].filter(Boolean).join("\n");
}
