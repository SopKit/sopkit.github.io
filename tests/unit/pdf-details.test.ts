import { describe, expect, test } from "bun:test";
import { PDFDict, PDFDocument, PDFHexString, PDFName, PDFRawStream } from "pdf-lib";
import { readDetails, removeDetails, stripJpeg, writeDetails } from "@/lib/pdf/metadata";
import { SECRET, storedText } from "./pdf-fixtures";

const N = PDFName.of;
const EMPTY = { title: "", author: "", subject: "", keywords: "", creator: "", producer: "" };

/** A JPEG with a camera block (APP1), a caption block (APP13) and a comment, each holding the secret. */
function photo(): Uint8Array {
	const block = (marker: number, text: string) => [0xff, marker, 0, text.length + 2, ...new TextEncoder().encode(text)];
	return new Uint8Array([0xff, 0xd8, ...block(0xe0, "JFIF"), ...block(0xe1, `Exif ${SECRET}`), ...block(0xed, `IPTC ${SECRET}`), ...block(0xfe, SECRET), ...block(0xdb, "tables"), 0xff, 0xda, 0, 2, 1, 2, 3, 0xff, 0xd9]);
}

const packet = (text: string) =>
	`<?xpacket begin=""?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF><rdf:Description xmp:CreatorTool="Writer &amp; Co" pdfaid:part="2"><dc:creator><rdf:Seq><rdf:li>${text}</rdf:li><rdf:li>Second</rdf:li></rdf:Seq></dc:creator></rdf:Description></rdf:RDF></x:xmpmeta>`;

/** The secret is in the Info dictionary, two XMP packets, program data, a thumbnail and a photo. */
async function detailedDocument(): Promise<Uint8Array> {
	const pdf = await PDFDocument.create({ updateMetadata: false });
	const { context } = pdf;
	const page = pdf.addPage([200, 200]);
	page.drawText("Visible words", { x: 10, y: 100, size: 12 });
	pdf.setAuthor(SECRET);
	pdf.setCreationDate(new Date("2024-01-31T09:30:00Z"));
	(context.lookup(context.trailerInfo.Info) as PDFDict).set(N("Company"), PDFHexString.fromText(`${SECRET} Ltd`));
	pdf.catalog.set(N("Metadata"), context.register(context.flateStream(packet(SECRET), { Type: "Metadata", Subtype: "XML" })));
	page.node.set(N("Metadata"), context.register(context.stream(packet(`${SECRET} page`), { Type: "Metadata", Subtype: "XML" })));
	page.node.set(N("PieceInfo"), context.obj({ Program: { Private: PDFHexString.fromText(SECRET) } }));
	page.node.set(N("Thumb"), context.register(context.flateStream(`thumb ${SECRET}`)));
	const image = context.register(PDFRawStream.of(context.obj({ Type: "XObject", Subtype: "Image", Width: 1, Height: 1, ColorSpace: "DeviceRGB", BitsPerComponent: 8, Filter: "DCTDecode" }) as PDFDict, photo()));
	page.node.setXObject(N("Photo"), image);
	return pdf.save();
}

describe("document details", () => {
	test("both places are read, and what they disagree on is shown", async () => {
		const report = readDetails(await PDFDocument.load(await detailedDocument(), { updateMetadata: false }));
		expect(report.details.author).toBe(SECRET);
		expect(report.xmp).toEqual({ author: `${SECRET}, Second`, creator: "Writer & Co" });
		expect(report.created).toBe("2024-01-31 09:30 UTC");
		expect(report.extra).toEqual([{ name: "Company", value: `${SECRET} Ltd` }]);
	});

	test("removing leaves nothing in the file, and the page is unchanged", async () => {
		const source = await detailedDocument();
		expect((await storedText(source)).split(SECRET).length - 1).toBeGreaterThanOrEqual(9);
		const pdf = await PDFDocument.load(source, { updateMetadata: false });
		expect(await removeDetails(pdf)).toEqual({ details: 3, packets: 2, photos: 1 });
		const bytes = await pdf.save();
		const text = await storedText(bytes);
		expect(text).not.toContain(SECRET);
		expect(text).toContain(Buffer.from("Visible words").toString("hex").toUpperCase());
		const after = await PDFDocument.load(bytes, { updateMetadata: false });
		expect(after.context.trailerInfo.Info).toBeUndefined();
		expect(after.catalog.has(N("Metadata"))).toBe(false);
	});

	test("a new author replaces the old one in both places", async () => {
		const pdf = await PDFDocument.load(await detailedDocument(), { updateMetadata: false });
		await writeDetails(pdf, { ...EMPTY, author: "A & B" });
		const after = await PDFDocument.load(await pdf.save(), { updateMetadata: false });
		const report = readDetails(after);
		expect(report.details).toEqual({ ...EMPTY, author: "A & B" });
		expect(report.xmp).toEqual({});
		// The PDF/A mark lives only in the packet.
		expect(await storedText(await after.save())).toContain("<pdfaid:part>2</pdfaid:part>");
	});

	test("a JPEG without details is returned as it is", () => {
		const clean = stripJpeg(photo());
		expect(new TextDecoder("latin1").decode(clean)).not.toContain(SECRET);
		expect(stripJpeg(clean)).toBe(clean);
	});
});
