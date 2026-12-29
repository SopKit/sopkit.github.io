import { decodePDFRawStream, PDFArray, PDFDict, PDFDocument, PDFHexString, PDFName, type PDFObject, PDFRawStream, PDFString, StandardFonts } from "pdf-lib";

/** Sample PDFs with a secret on one page, and a search that looks at everything stored in a file. */

const N = PDFName.of;

export const SECRET = "ZEBRAFISH";

/**
 * Four pages. Page 2 holds the secret in its text, a form answer, a note, a
 * bookmark, a link name, a picture in the list all pages share and its tags.
 * Page 1 links to page 2 twice, once directly and once by name, and to page 3.
 */
export async function secretDocument(): Promise<Uint8Array> {
	const pdf = await PDFDocument.create();
	const { context } = pdf;
	const font = await pdf.embedFont(StandardFonts.Helvetica);
	const pages = ["First page", SECRET, "Third page", "Fourth page"].map((label, index) => {
		const page = pdf.addPage([400, index === 3 ? 600 : 400]);
		page.drawText(label, { x: 40, y: 300, size: 24, font });
		return page;
	});
	await pdf.flush();
	const refs = pages.map((page) => page.ref);

	const picture = (note: string) => context.register(context.flateStream(`0 0 m 10 10 l S % picture ${note}`, { Type: "XObject", Subtype: "Form", BBox: [0, 0, 10, 10] }));
	const fonts = context.obj(Object.fromEntries(pages.flatMap((page) => (page.node.Resources()?.lookup(N("Font"), PDFDict).entries() ?? []).map(([key, value]) => [key.decodeText(), value]))));
	const shared = context.register(context.obj({ Font: fonts, XObject: { PicOne: picture("of page one"), PicTwo: picture(SECRET) }, ExtGState: {} }));
	for (const page of pages) page.node.set(N("Resources"), shared);
	pages[0].node.addContentStream(context.register(context.flateStream("q /PicOne Do Q")));
	pages[1].node.addContentStream(context.register(context.flateStream("q /PicTwo Do Q")));

	const link = (target: object) => context.register(context.obj({ Type: "Annot", Subtype: "Link", Rect: [40, 280, 200, 330], ...target }));
	pages[0].node.addAnnot(link({ Dest: [refs[1], "Fit"] }));
	pages[0].node.addAnnot(link({ A: { S: "GoTo", D: PDFString.of(`${SECRET}-chapter`) } }));
	pages[0].node.addAnnot(link({ Dest: [refs[2], "Fit"] }));
	pages[1].node.addAnnot(context.register(context.obj({ Type: "Annot", Subtype: "Text", Rect: [10, 10, 30, 30], Contents: PDFHexString.fromText(`${SECRET} note`) })));
	pdf.catalog.set(N("Names"), context.obj({ Dests: { Names: [PDFString.of(`${SECRET}-chapter`), [refs[1], "Fit"]] } }));

	// One parent field with a child on page 1 and a child on page 2, and no page entry in the children.
	const parent = context.obj({ T: PDFString.of("person"), FT: "Tx" });
	const parentRef = context.register(parent);
	const field = (name: string, value: string) =>
		context.register(context.obj({ Type: "Annot", Subtype: "Widget", FT: "Tx", T: PDFString.of(name), V: PDFHexString.fromText(value), DA: PDFString.of("/Helv 12 Tf 0 g"), Rect: [40, 100, 200, 120], Parent: parentRef }));
	const [open, hidden] = [field("city", "Patna"), field("diagnosis", SECRET)];
	parent.set(N("Kids"), context.obj([open, hidden]));
	pages[0].node.addAnnot(open);
	pages[1].node.addAnnot(hidden);
	pdf.catalog.set(N("AcroForm"), context.register(context.obj({ Fields: [parentRef], DA: PDFString.of("/Helv 12 Tf 0 g"), DR: { Font: { Helv: font.ref } } })));

	const outline = context.obj({ Type: "Outlines" });
	const outlineRef = context.register(outline);
	const entries = [["Start", 0], [`${SECRET} chapter`, 1], ["Third", 2]].map(([title, page]) => {
		const dict = context.obj({ Title: PDFHexString.fromText(title as string), Parent: outlineRef, Dest: [refs[page as number], "Fit"] });
		return { dict, ref: context.register(dict) };
	});
	entries.forEach(({ dict }, i) => {
		if (i) dict.set(N("Prev"), entries[i - 1].ref);
		if (entries[i + 1]) dict.set(N("Next"), entries[i + 1].ref);
	});
	outline.set(N("First"), entries[0].ref);
	outline.set(N("Last"), entries[2].ref);
	outline.set(N("Count"), context.obj(3));
	pdf.catalog.set(N("Outlines"), outlineRef);
	pdf.catalog.set(N("StructTreeRoot"), context.register(context.obj({ Type: "StructTreeRoot", K: { S: "Figure", Pg: refs[1], Alt: PDFHexString.fromText(`${SECRET} drawing`) } })));
	pdf.setTitle("Shared title");
	return pdf.save();
}

/** Everything a file stores, decompressed: streams, strings, names. */
export async function storedText(bytes: Uint8Array): Promise<string> {
	const pdf = await PDFDocument.load(bytes, { updateMetadata: false });
	const parts: string[] = [];
	const seen = new Set<PDFObject>();
	const read = (object: PDFObject | undefined) => {
		if (!object || seen.has(object)) return;
		seen.add(object);
		if (object instanceof PDFRawStream) {
			read(object.dict);
			let content = object.getContents();
			try {
				content = decodePDFRawStream(object).decode();
			} catch {
				// Pictures and fonts can use filters pdf-lib does not know; search them as stored.
			}
			const text = new TextDecoder("latin1").decode(content);
			parts.push(text, ...[...text.matchAll(/<([0-9A-Fa-f\s]{2,})>/g)].map((match) => Buffer.from(match[1].replace(/\s/g, ""), "hex").toString("latin1")));
		} else if (object instanceof PDFDict) {
			for (const [key, value] of object.entries()) {
				parts.push(key.decodeText());
				read(value);
			}
		} else if (object instanceof PDFArray) object.asArray().forEach(read);
		else if (object instanceof PDFString || object instanceof PDFHexString) parts.push(object.decodeText());
		else if (object instanceof PDFName) parts.push(object.decodeText());
	};
	for (const [, object] of pdf.context.enumerateIndirectObjects()) read(object);
	const { Info } = pdf.context.trailerInfo;
	read(Info);
	return parts.join("\n");
}

export const pdfFile = (bytes: Uint8Array, name = "sample.pdf") => new File([bytes as BlobPart], name, { type: "application/pdf" });
