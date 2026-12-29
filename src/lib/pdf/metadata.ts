import { decodePDFRawStream, PDFArray, PDFDict, type PDFDocument, PDFHexString, PDFName, PDFRawStream, PDFStream, PDFString } from "pdf-lib";
import { dropOrphans } from "./drop-hidden-pages";

/**
 * Document details are kept in two places: the Info dictionary and an XMP
 * packet (XML). Programs show one or the other, so both have to be changed or
 * removed together, or the old author stays readable.
 */

const N = PDFName.of;

export const DETAIL_KEYS = ["title", "author", "subject", "keywords", "creator", "producer"] as const;
export type DetailKey = (typeof DETAIL_KEYS)[number];
export type PdfDetails = Record<DetailKey, string>;

const INFO_NAMES: Record<DetailKey, string> = { title: "Title", author: "Author", subject: "Subject", keywords: "Keywords", creator: "Creator", producer: "Producer" };

function infoDict(pdf: PDFDocument): PDFDict | undefined {
	const info = pdf.context.lookup(pdf.context.trailerInfo.Info);
	return info instanceof PDFDict ? info : undefined;
}

const textOf = (value: unknown) => (value instanceof PDFString || value instanceof PDFHexString ? value.decodeText().trim() : "");

/** The XMP packet of the document itself, as XML. */
export function readXmp(pdf: PDFDocument): string {
	const stream = pdf.catalog.lookup(N("Metadata"));
	if (!(stream instanceof PDFRawStream)) return "";
	try {
		return new TextDecoder().decode(stream.dict.has(N("Filter")) ? decodePDFRawStream(stream).decode() : stream.getContents());
	} catch {
		return "";
	}
}

const unescapeXml = (text: string) => text.replace(/&(lt|gt|quot|apos|amp);/g, (_, name: string) => ({ lt: "<", gt: ">", quot: '"', apos: "'", amp: "&" })[name] as string);
const escapeXml = (text: string) => text.replace(/[<>&"]/g, (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[char] as string);

/** One property, written either as an element (plain or as a list) or as an attribute. */
export function xmpValue(xml: string, name: string): string {
	const element = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`).exec(xml)?.[1];
	if (element !== undefined) {
		const items = [...element.matchAll(/<rdf:li[^>]*>([\s\S]*?)<\/rdf:li>/g)].map((match) => match[1].trim());
		return unescapeXml((items.length ? items.join(", ") : element.replace(/<[^>]+>/g, "")).trim());
	}
	return unescapeXml((new RegExp(`\\s${name}="([^"]*)"`).exec(xml)?.[1] ?? "").trim());
}

const XMP_NAMES: Record<DetailKey, string> = { title: "dc:title", author: "dc:creator", subject: "dc:description", keywords: "pdf:Keywords", creator: "xmp:CreatorTool", producer: "pdf:Producer" };

export interface DetailReport {
	details: PdfDetails;
	/** Values the XMP packet gives where they differ from the Info dictionary. */
	xmp: Partial<PdfDetails>;
	hasXmp: boolean;
	created: string;
	modified: string;
	/** Entries programs added themselves, such as a company name. */
	extra: { name: string; value: string }[];
}

/** "D:20240131093000+05'30'" as "2024-01-31 09:30". */
export function readablePdfDate(value: string): string {
	const match = /^(?:D:)?(\d{4})(\d{2})?(\d{2})?(\d{2})?(\d{2})?/.exec(value);
	if (!match) return value;
	const [, year, month = "01", day = "01", hour, minute = "00"] = match;
	return `${year}-${month}-${day}${hour ? ` ${hour}:${minute}${/Z/.test(value) ? " UTC" : ""}` : ""}`;
}

export function readDetails(pdf: PDFDocument): DetailReport {
	const info = infoDict(pdf);
	const read = (name: string) => textOf(info?.lookup(N(name)));
	const details = Object.fromEntries(DETAIL_KEYS.map((key) => [key, read(INFO_NAMES[key])])) as PdfDetails;
	const xml = readXmp(pdf);
	const xmp: Partial<PdfDetails> = {};
	for (const key of DETAIL_KEYS) {
		const value = xmpValue(xml, XMP_NAMES[key]);
		if (value && value !== details[key]) xmp[key] = value;
	}
	const known = new Set([...Object.values(INFO_NAMES), "CreationDate", "ModDate", "Trapped"]);
	const extra = (info?.entries() ?? []).filter(([name]) => !known.has(name.decodeText())).map(([name]) => ({ name: name.decodeText(), value: read(name.decodeText()) }));
	return {
		details,
		xmp,
		hasXmp: Boolean(xml),
		created: readablePdfDate(read("CreationDate") || xmpValue(xml, "xmp:CreateDate").replace(/\D/g, "").slice(0, 12)),
		modified: readablePdfDate(read("ModDate") || xmpValue(xml, "xmp:ModifyDate").replace(/\D/g, "").slice(0, 12)),
		extra: extra.filter((entry) => entry.value),
	};
}

function xmpPacket(details: PdfDetails, old: string): string {
	const text = (name: string, value: string) => (value ? `<${name}>${escapeXml(value)}</${name}>` : "");
	const list = (name: string, kind: string, value: string, language = "") => (value ? `<${name}><rdf:${kind}><rdf:li${language}>${escapeXml(value)}</rdf:li></rdf:${kind}></${name}>` : "");
	const anyLanguage = ' xml:lang="x-default"';
	// Archive files (PDF/A) say so only here, so that mark is kept.
	const archive = ["part", "conformance"].map((name) => text(`pdfaid:${name}`, xmpValue(old, `pdfaid:${name}`))).join("");
	const body = [
		list("dc:title", "Alt", details.title, anyLanguage),
		list("dc:creator", "Seq", details.author),
		list("dc:description", "Alt", details.subject, anyLanguage),
		text("pdf:Keywords", details.keywords),
		text("xmp:CreatorTool", details.creator),
		text("pdf:Producer", details.producer),
		archive,
	].join("");
	return `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:pdf="http://ns.adobe.com/pdf/1.3/" xmlns:xmp="http://ns.adobe.com/xap/1.0/" xmlns:pdfaid="http://www.aiim.org/pdfa/ns/id/">${body}</rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>`;
}

/** Writes the six fields to both places. An empty field removes the entry. */
export async function writeDetails(pdf: PDFDocument, details: PdfDetails): Promise<void> {
	let info = infoDict(pdf);
	if (!info) {
		info = pdf.context.obj({});
		pdf.context.trailerInfo.Info = pdf.context.register(info);
	}
	for (const key of DETAIL_KEYS) {
		const value = details[key].trim();
		if (value) info.set(N(INFO_NAMES[key]), PDFHexString.fromText(value));
		else info.delete(N(INFO_NAMES[key]));
	}
	const xml = readXmp(pdf);
	if (pdf.catalog.has(N("Metadata"))) {
		const stream = pdf.context.stream(new TextEncoder().encode(xmpPacket(details, xml)), { Type: "Metadata", Subtype: "XML" });
		pdf.catalog.set(N("Metadata"), pdf.context.register(stream));
	}
	await dropOrphans(pdf);
}

/** Removes camera details, place and editing notes from a JPEG file. The picture itself is not touched. */
export function stripJpeg(bytes: Uint8Array): Uint8Array {
	if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return bytes;
	const keep: [number, number][] = [[0, 2]];
	let at = 2;
	while (at + 4 <= bytes.length && bytes[at] === 0xff) {
		const marker = bytes[at + 1];
		if (marker === 0xda) break;
		const end = at + 2 + (bytes[at + 2] << 8) + bytes[at + 3];
		if (end > bytes.length || end < at + 4) return bytes;
		// APP1 holds Exif and XMP, APP13 holds IPTC, COM is free text.
		if (marker !== 0xe1 && marker !== 0xed && marker !== 0xfe) keep.push([at, end]);
		at = end;
	}
	if (bytes[at] !== 0xff) return bytes;
	keep.push([at, bytes.length]);
	const length = keep.reduce((sum, [start, end]) => sum + end - start, 0);
	if (length === bytes.length) return bytes;
	const out = new Uint8Array(length);
	let to = 0;
	for (const [start, end] of keep) {
		out.set(bytes.subarray(start, end), to);
		to += end - start;
	}
	return out;
}

export interface RemovalReport {
	details: number;
	packets: number;
	photos: number;
}

/** Takes out both kinds of details, thumbnails, private data of programs and the details inside JPEG photos. */
export async function removeDetails(pdf: PDFDocument): Promise<RemovalReport> {
	const { context } = pdf;
	const report: RemovalReport = { details: infoDict(pdf)?.keys().length ?? 0, packets: 0, photos: 0 };
	delete context.trailerInfo.Info;
	// The file number stays the same in every version of a document, so it can link copies.
	delete context.trailerInfo.ID;
	const seen = new Set<PDFDict | PDFArray>();
	const clean = (value: unknown) => {
		const holder = value instanceof PDFStream ? value.dict : value;
		if (holder instanceof PDFArray) {
			if (seen.has(holder)) return;
			seen.add(holder);
			for (const item of holder.asArray()) clean(item);
		} else if (holder instanceof PDFDict) {
			if (seen.has(holder)) return;
			seen.add(holder);
			if (holder.delete(N("Metadata"))) report.packets++;
			for (const name of ["PieceInfo", "LastModified", "Thumb"]) holder.delete(N(name));
			for (const item of holder.values()) clean(item);
		}
	};
	for (const [ref, object] of context.enumerateIndirectObjects()) {
		clean(object);
		if (!(object instanceof PDFRawStream)) continue;
		const filter = object.dict.lookup(N("Filter"));
		const only = filter instanceof PDFArray && filter.size() === 1 ? filter.lookup(0) : filter;
		if (only !== N("DCTDecode")) continue;
		const stripped = stripJpeg(object.contents);
		if (stripped === object.contents) continue;
		context.assign(ref, PDFRawStream.of(object.dict, stripped));
		report.photos++;
	}
	await dropOrphans(pdf);
	return report;
}
