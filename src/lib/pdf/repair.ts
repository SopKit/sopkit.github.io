import { unzlibSync } from "fflate";
import { PDFArray, PDFContext, PDFDict, PDFDocument, PDFName, PDFNumber, type PDFObject, PDFObjectParser, PDFObjectStreamParser, PDFRawStream, PDFRef, PDFStream, PDFWriter } from "pdf-lib";
import { lockedMessage, PdfFileError } from "./open-pdf";

/**
 * Rebuilds damaged PDFs.
 *
 * A PDF is a pile of numbered objects plus a table that says where each one
 * starts. Most damage hits the table, or the end of the file where the table
 * sits, while the objects themselves are fine. So the objects are read one by
 * one from the file itself, the page list is put together again and a new
 * table is written. What is no longer in the file cannot come back.
 */

export interface RepairResult {
	bytes: Uint8Array;
	/** What was wrong with the file, one plain sentence each. Empty when nothing was found. */
	found: string[];
	pages: number;
	/** Pages the file says it has but that are not in it any more. */
	lostPages: number;
	/** 1-based numbers of pages that have lost text or pictures. */
	damagedPages: number[];
	/** Pages whose letters are drawn with a stand-in font, because their own font is gone. */
	fontPages: number[];
}

const N = PDFName.of;
const latin1 = new TextDecoder("latin1");
const SPACE = "[\\x00\\t\\n\\f\\r ]";
const OBJECT = new RegExp(`(\\d{1,10})${SPACE}+(\\d{1,5})${SPACE}+obj(?![a-z])`, "g");
const objectAt = (text: string, at: number) => new RegExp(`^${SPACE}*(\\d+)${SPACE}+(\\d+)${SPACE}+obj`).exec(text.slice(at, at + 60));

/** Looks for the usual kinds of damage in the frame of the file: header, object table, trailer and end mark. */
export function findDamage(text: string): string[] {
	const found: string[] = [];
	const header = text.slice(0, 4096).indexOf("%PDF-");
	if (header < 0) found.push("The first line, which marks the file as a PDF, is missing.");
	else if (header > 0) found.push(`${header.toLocaleString("en-US")} bytes of other data sit in front of the PDF.`);
	// Positions in the table count from the header line.
	const shift = Math.max(header, 0);
	const end = text.lastIndexOf("%%EOF");
	if (end < 0) found.push("The end of the file is missing. This happens when a download or a copy stops early.");
	const pointers = [...text.matchAll(new RegExp(`startxref${SPACE}+(\\d+)`, "g"))];
	const pointer = pointers[pointers.length - 1];
	if (!pointer) {
		found.push("The pointer to the object table is missing.");
		return found;
	}
	const at = Number(pointer[1]);
	const table = [at + shift, at].find((start) => /^\s*xref\b/.test(text.slice(start, start + 20)));
	if (table === undefined) {
		if (![at + shift, at].some((start) => objectAt(text, start))) found.push("The pointer to the object table leads to the wrong place.");
		return found;
	}
	const [wrong, total] = checkTable(text, table, shift);
	if (wrong) found.push(`${wrong.toLocaleString("en-US")} of ${total.toLocaleString("en-US")} entries in the object table point to the wrong place.`);
	if (!/trailer\b/.test(text.slice(table))) found.push("The trailer, which says where the document starts, is missing.");
	return found;
}

function checkTable(text: string, start: number, shift: number): [wrong: number, total: number] {
	const rows = text.slice(start, start + 4_000_000).split(/\r\n|\r|\n/);
	let number = 0;
	let wrong = 0;
	let total = 0;
	for (const row of rows.slice(/^\s*xref\s*$/.test(rows[0]) ? 1 : 0)) {
		const entry = /^(\d{10}) (\d{5}) ([nf])\s*$/.exec(row.trimEnd());
		if (entry) {
			if (entry[3] === "n") {
				total++;
				const offset = Number(entry[1]);
				if (![offset + shift, offset].some((at) => Number(objectAt(text, at)?.[1] ?? -1) === number)) wrong++;
			}
			number++;
			continue;
		}
		const section = /^(\d+) (\d+)\s*$/.exec(row);
		if (!section) break;
		number = Number(section[1]);
	}
	return [wrong, total];
}

/** Reads every object that can still be read, in the order of the file. Later copies replace earlier ones. */
async function salvageObjects(bytes: Uint8Array, text: string): Promise<{ context: PDFContext; order: PDFRef[]; encrypted: boolean; cut: Set<PDFObject> }> {
	const context = PDFContext.create();
	const cut = new Set<PDFObject>();
	const order = new Set<PDFRef>();
	let encrypted = new RegExp(`trailer[\\s\\S]{0,2000}?/Encrypt${SPACE}*\\d`).test(text);
	OBJECT.lastIndex = 0;
	for (let match = OBJECT.exec(text); match; match = OBJECT.exec(text)) {
		const ref = PDFRef.of(Number(match[1]), Number(match[2]));
		const start = match.index + match[0].length;
		const read = readObject(bytes.subarray(start), context);
		if (!read) continue;
		// What looks like an object inside a picture is not one.
		if (read.length) OBJECT.lastIndex = start + read.length;
		const { object } = read;
		if (read.isCut) cut.add(object);
		if (object instanceof PDFRawStream) {
			const type = object.dict.get(N("Type"));
			if (type === N("XRef")) {
				encrypted ||= object.dict.has(N("Encrypt"));
				for (const key of ["Root", "Info"] as const) context.trailerInfo[key] = object.dict.get(N(key)) ?? context.trailerInfo[key];
				continue;
			}
			if (type === N("ObjStm")) {
				const before = new Set(context.enumerateIndirectObjects().map(([inner]) => inner));
				try {
					await PDFObjectStreamParser.forStream(object).parseIntoContext();
				} catch {
					// The objects before the damaged spot have been read.
				}
				for (const [inner] of context.enumerateIndirectObjects()) if (!before.has(inner)) order.add(inner);
				continue;
			}
		}
		context.assign(ref, object);
		order.add(ref);
	}
	return { context, order: [...order], encrypted, cut };
}

interface ReadObject {
	object: PDFObject;
	length: number;
	isCut?: boolean;
}

function readObject(bytes: Uint8Array, context: PDFContext): ReadObject | null {
	const parser = PDFObjectParser.forBytes(bytes, context) as unknown as { bytes: { offset(): number }; parseObject(): PDFObject; parseDict(): PDFDict; skipWhitespaceAndComments(): void };
	try {
		parser.skipWhitespaceAndComments();
		return { object: parser.parseObject(), length: parser.bytes.offset() };
	} catch {
		return cutStream(bytes, context);
	}
}

/** The last stream of a cut-off file. Its first part is still good, and readers show what they can. */
function cutStream(bytes: Uint8Array, context: PDFContext): ReadObject | null {
	const parser = PDFObjectParser.forBytes(bytes, context) as unknown as { bytes: { offset(): number }; parseDict(): PDFDict; skipWhitespaceAndComments(): void };
	try {
		parser.skipWhitespaceAndComments();
		const dict = parser.parseDict();
		parser.skipWhitespaceAndComments();
		const at = parser.bytes.offset();
		const mark = /^stream(\r\n|\n|\r)?/.exec(latin1.decode(bytes.subarray(at, at + 8)));
		if (!mark) return null;
		// Only at the very end of the file; elsewhere the next object would be swallowed.
		if (/\d+\s+\d+\s+obj\b/.test(latin1.decode(bytes.subarray(at)))) return null;
		return { object: PDFRawStream.of(dict, bytes.slice(at + mark[0].length)), length: bytes.length, isCut: true };
	} catch {
		return null;
	}
}

const typeOf = (dict: PDFDict) => dict.lookup(N("Type"));
const isPage = (dict: PDFDict) => typeOf(dict) === N("Page") || (!dict.has(N("Kids")) && dict.has(N("Contents")) && dict.has(N("MediaBox")));
const INHERITED = ["Resources", "MediaBox", "CropBox", "Rotate"];

interface FoundPage {
	ref: PDFRef;
	dict: PDFDict;
	inherited: Map<string, PDFObject>;
}

/** Follows the page tree as far as it goes and counts the branches that lead nowhere. */
function walkPages(context: PDFContext, root: PDFObject | undefined) {
	const pages: FoundPage[] = [];
	const seen = new Set<PDFDict>();
	let broken = 0;
	const walk = (entry: PDFObject | undefined, inherited: Map<string, PDFObject>) => {
		const node = context.lookup(entry);
		if (!(node instanceof PDFDict) || seen.has(node)) {
			broken++;
			return;
		}
		seen.add(node);
		const passed = new Map(inherited);
		for (const key of INHERITED) {
			const value = node.get(N(key));
			if (value) passed.set(key, value);
		}
		const kids = node.lookup(N("Kids"));
		if (kids instanceof PDFArray) for (const kid of kids.asArray()) walk(kid, passed);
		else if (isPage(node) && entry instanceof PDFRef) pages.push({ ref: entry, dict: node, inherited: passed });
		else broken++;
	};
	walk(root, new Map());
	const node = context.lookup(root);
	const count = node instanceof PDFDict ? node.lookup(N("Count")) : undefined;
	return { pages, broken, claimed: count instanceof PDFNumber ? count.asNumber() : 0 };
}

/** The check sum that ends every zlib block. */
function adler32(bytes: Uint8Array): number {
	let a = 1;
	let b = 0;
	for (const byte of bytes) {
		a = (a + byte) % 65521;
		b = (b + a) % 65521;
	}
	return ((b << 16) | a) >>> 0;
}

/** Whether the drawing commands of a page can still be unpacked and match their check sum. */
function isReadable(stream: PDFObject | undefined): boolean {
	if (!(stream instanceof PDFRawStream) || stream.dict.lookup(N("Filter")) !== N("FlateDecode")) return true;
	try {
		const packed = stream.getContents();
		const sum = adler32(unzlibSync(packed));
		// A line end or two can follow the check sum.
		const end = packed.subarray(-8);
		const view = new DataView(end.buffer, end.byteOffset, end.byteLength);
		for (let at = end.length - 4; at >= 0; at--) if (view.getUint32(at) === sum) return true;
		return false;
	} catch {
		return false;
	}
}

/** Whether something in this part of the page is damaged or no longer in the file. */
function hasGap(context: PDFContext, start: (PDFObject | undefined)[], cut: Set<PDFObject>): boolean {
	const queue = [...start];
	const seen = new Set<PDFObject>();
	while (queue.length) {
		const object = queue.pop();
		if (!object || seen.has(object)) continue;
		if (cut.has(object)) return true;
		seen.add(object);
		if (object instanceof PDFRef) {
			const target = context.lookup(object);
			if (!target) return true;
			queue.push(target);
		} else if (object instanceof PDFArray) queue.push(...object.asArray());
		else if (object instanceof PDFDict) queue.push(...object.entries().filter(([key]) => key !== N("Parent")).map(([, value]) => value));
		else if (object instanceof PDFStream) queue.push(...object.dict.values());
	}
	return false;
}

function pageGaps(context: PDFContext, page: PDFDict, cut: Set<PDFObject>): { content: boolean; fonts: boolean } {
	const contents = page.lookup(N("Contents"));
	const parts = contents instanceof PDFArray ? contents.asArray() : [contents];
	const resources = page.lookup(N("Resources"));
	const entries = resources instanceof PDFDict ? resources.entries() : [];
	return {
		content: parts.some((part) => !isReadable(context.lookup(part))) || hasGap(context, [page.get(N("Contents")), ...entries.filter(([key]) => key !== N("Font")).map(([, value]) => value)], cut),
		fonts: hasGap(context, entries.filter(([key]) => key === N("Font")).map(([, value]) => value), cut),
	};
}

const lost = (name: string) => new PdfFileError(`No page could be found in "${name}". The part of the file that holds the pages is gone, so it cannot be repaired here. Look for another copy: the original e-mail, a backup or the download page.`);

export async function repairPdf(bytes: Uint8Array, name: string): Promise<RepairResult> {
	if (!bytes.length) throw new PdfFileError(`"${name}" is empty (0 bytes). There is nothing in it to repair. Copy or download it again.`);
	if (bytes.every((byte) => byte === 0)) throw new PdfFileError(`"${name}" contains only zeros. The space was reserved, but the content was never written, so there is nothing to repair. Look for another copy.`);
	const text = latin1.decode(bytes);
	OBJECT.lastIndex = 0;
	if (!OBJECT.test(text)) {
		throw new PdfFileError(
			/<html|<!doctype/i.test(text.slice(0, 2048))
				? `"${name}" is a web page saved under a PDF name, often a sign-in or error page. Open the link again in the browser and download the PDF itself.`
				: `"${name}" has no PDF content inside. It is a different kind of file, or too little of it is left.`,
		);
	}
	const found = findDamage(text);

	let context: PDFContext | undefined;
	let order: PDFRef[] = [];
	let info: PDFObject | undefined;
	let cut = new Set<PDFObject>();
	try {
		const document = await PDFDocument.load(bytes, { updateMetadata: false });
		context = document.context;
		info = context.trailerInfo.Info;
	} catch (error) {
		if (/is encrypted/i.test(error instanceof Error ? error.message : "")) throw new PdfFileError(lockedMessage(name));
	}
	let catalog = context?.lookup(context.trailerInfo.Root);
	let tree = context && catalog instanceof PDFDict ? walkPages(context, catalog.get(N("Pages"))) : undefined;
	if (!context || !(catalog instanceof PDFDict) || !tree?.pages.length || tree.broken) {
		const saved = await salvageObjects(bytes, text);
		if (saved.encrypted) throw new PdfFileError(`"${name}" is damaged and also locked with a password. Its content is scrambled, so it cannot be put together again here.`);
		context = saved.context;
		order = saved.order;
		cut = saved.cut;
		info ??= context.trailerInfo.Info;
		const all = order.map((ref) => ({ ref, dict: context?.lookup(ref) })).filter((entry): entry is { ref: PDFRef; dict: PDFDict } => entry.dict instanceof PDFDict);
		// The last copy in the file is the current one.
		const newestFirst = [...all].reverse();
		const root = newestFirst.find(({ dict }) => typeOf(dict) === N("Catalog"));
		catalog = root?.dict;
		// Without a catalog, the top of the page tree is the branch that has no parent.
		const top = root?.dict.get(N("Pages")) ?? newestFirst.find(({ dict }) => typeOf(dict) === N("Pages") && !context?.lookup(dict.get(N("Parent"))))?.ref;
		if (!root) found.push("The document catalog, the starting point of the file, is missing.");
		tree = top ? walkPages(context, top) : { pages: [], broken: 0, claimed: 0 };
		if (!tree.pages.length) {
			// No usable tree: take every page that is left, in the order of the file.
			found.push("The page list is missing, so the pages were collected one by one.");
			const pages = all.filter(({ dict }) => typeOf(dict) === N("Page"));
			tree = { pages: pages.map(({ ref, dict }) => ({ ref, dict, inherited: new Map() })), broken: 0, claimed: tree.claimed };
		}
	}
	const { pages, broken, claimed } = tree;
	if (!pages.length) throw lost(name);
	const lostPages = Math.max(broken, claimed - pages.length, 0);

	// A flat page list with nothing left to inherit.
	const kids = context.obj(pages.map(({ ref }) => ref));
	const listRef = context.register(context.obj({ Type: "Pages", Kids: kids, Count: pages.length }));
	const damagedPages: number[] = [];
	const fontPages: number[] = [];
	pages.forEach(({ dict, inherited }, index) => {
		for (const [key, value] of inherited) dict.set(N(key), value);
		if (!dict.has(N("MediaBox"))) dict.set(N("MediaBox"), context.obj([0, 0, 612, 792]));
		// The list that names the fonts and pictures of the page. When it is gone, letters are drawn with no font at all.
		const lostNames = dict.has(N("Resources")) && !(context.lookup(dict.get(N("Resources"))) instanceof PDFDict);
		if (lostNames || !dict.has(N("Resources"))) dict.set(N("Resources"), context.obj({}));
		dict.set(N("Parent"), listRef);
		const gaps = pageGaps(context, dict, cut);
		if (gaps.content || lostNames) damagedPages.push(index + 1);
		if (gaps.fonts) fontPages.push(index + 1);
	});
	const start = catalog instanceof PDFDict ? catalog.clone(context) : context.obj({ Type: "Catalog" });
	start.set(N("Pages"), listRef);
	const { trailerInfo } = context;
	trailerInfo.Root = context.register(start);
	trailerInfo.Info = info && context.lookup(info) instanceof PDFDict ? info : undefined;
	trailerInfo.Encrypt = undefined;
	const written = await PDFWriter.forContext(context, 200).serializeToBuffer();
	return { bytes: written, found, pages: pages.length, lostPages, damagedPages, fontPages };
}
