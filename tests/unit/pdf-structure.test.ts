import { describe, expect, test } from "bun:test";
import { cmyk, grayscale, PDFDocument, PDFName, PDFNumber, PDFString, rgb, StandardFonts } from "pdf-lib";
import { analysePdf, scanContent } from "@/lib/pdf/inspect";
import { colorVerdict, fontVerdict, overview, pagesLabel, reportText } from "@/lib/pdf/inspect-text";

const report = async (pdf: PDFDocument) => {
	const bytes = await pdf.save();
	return analysePdf(await PDFDocument.load(bytes, { updateMetadata: false }), bytes);
};
/** A page with its own page description and color spaces. */
const raw = async (content: string, spaces: Record<string, unknown> = {}) => {
	const pdf = await PDFDocument.create();
	const page = pdf.addPage([200, 200]);
	page.node.set(PDFName.of("Contents"), pdf.context.register(pdf.context.flateStream(content)));
	page.node.set(PDFName.of("Resources"), pdf.context.obj({ ColorSpace: spaces as never }));
	return pdf;
};
const labels = async (pdf: PDFDocument) => (await report(pdf)).colors.map(({ label }) => label).sort();

describe("reading a page description", () => {
	const operators = (text: string) => {
		const seen: string[] = [];
		scanContent(new TextEncoder().encode(text), (operator, args) => seen.push(`${args.join(" ")} ${operator}`.trim()));
		return seen;
	};
	test("text, comments and arrays are not taken for operators", () => {
		expect(operators("% 1 0 0 rg\n(0 g \\) (1 g) f) Tj [(k) -120 (K)] TJ <30206720> Tj 0.5 g")).toEqual(["Tj", "TJ", "Tj", "0.5 g"]);
	});
	test("names with codes, numbers without a leading zero, property lists", () => {
		expect(operators("/Sp#6ft cs -.5 +1 .25 rg /P <</MCID 3 /A [1 2]>> BDC f*")).toEqual(["/Spot cs", "-0.5 1 0.25 rg", "/P BDC", "f*"]);
	});
	test("picture data in the page is skipped", () => {
		expect(operators("q BI /W 2 /H 1 /CS /RGB /BPC 8 ID \u0001EI \u0002 1 0 0 rg\u0000\nEI Q 0 g")).toEqual(["q", "/W 2 /H 1 /CS /RGB /BPC 8 BI", "Q", "0 g"]);
	});
});

describe("colors", () => {
	test("text, drawings and pages are told apart", async () => {
		const pdf = await PDFDocument.create();
		const font = await pdf.embedFont(StandardFonts.Helvetica);
		pdf.addPage().drawText("red", { font, color: rgb(1, 0, 0) });
		const second = pdf.addPage();
		second.drawRectangle({ width: 10, height: 10, color: cmyk(0, 1, 1, 0) });
		second.drawText("gray", { font, color: grayscale(0.4) });
		const { colors } = await report(pdf);
		expect(colors.find(({ family }) => family === "RGB")).toMatchObject({ uses: ["text"], pages: [1] });
		expect(colors.find(({ family }) => family === "CMYK")).toMatchObject({ uses: ["drawings"], pages: [2] });
		expect(colors.find(({ family }) => family === "Gray")).toMatchObject({ uses: ["text"], pages: [2] });
		expect(colorVerdict(colors)).toStartWith("Mixed");
	});
	test("a color that is set but never painted does not count", async () => {
		expect(await labels(await raw("1 0 0 rg 0 0 0 1 k 0 0 10 10 re f"))).toEqual(["CMYK"]);
		expect(await labels(await raw("q 1 0 0 rg Q 0 0 10 10 re f"))).toEqual(["Gray or black"]);
	});
	test("spot colors are named, process inks are CMYK", async () => {
		const tint = { FunctionType: 2, Domain: [0, 1], C0: [0, 0, 0, 0], C1: [0, 1, 0, 0], N: 1 };
		const spaces = { S: ["Separation", PDFName.of("PANTONE 185 C"), "DeviceCMYK", tint], K: ["Separation", "Black", "DeviceCMYK", tint] };
		const pdf = await raw("/S cs 1 scn 0 0 10 10 re f /K cs 1 scn 0 0 5 5 re f", spaces);
		expect(await labels(pdf)).toEqual(["CMYK", 'Spot color "PANTONE 185 C"']);
		expect(colorVerdict((await report(pdf)).colors)).toBe("CMYK: this PDF uses printing colors only, plus 1 spot color.");
	});
	test("an ICC profile is judged by its number of parts", async () => {
		const pdf = await raw("/C cs 0 0 0 1 scn 0 0 10 10 re f");
		const profile = pdf.context.register(pdf.context.stream("x", { N: 4 }));
		pdf.getPage(0).node.set(PDFName.of("Resources"), pdf.context.obj({ ColorSpace: { C: ["ICCBased", profile] } }));
		expect(await labels(pdf)).toEqual(["CMYK (with an ICC profile)"]);
	});
	test("colors inside a reused drawing belong to every page that shows it", async () => {
		const pdf = await raw("/F Do");
		const form = pdf.context.register(pdf.context.flateStream("0 1 0 0 k 0 0 9 9 re f", { Type: "XObject", Subtype: "Form", BBox: [0, 0, 9, 9] }));
		pdf.getPage(0).node.set(PDFName.of("Resources"), pdf.context.obj({ XObject: { F: form } }));
		const copy = pdf.addPage([200, 200]);
		copy.node.set(PDFName.of("Contents"), pdf.getPage(0).node.get(PDFName.of("Contents")) as never);
		copy.node.set(PDFName.of("Resources"), pdf.context.obj({ XObject: { F: form } }));
		expect((await report(pdf)).colors).toMatchObject([{ family: "CMYK", pages: [1, 2] }]);
	});
	test("an empty page uses no color", async () => {
		expect(colorVerdict((await report(await raw("")).then(({ colors }) => colors)))).toBe("No color is used: the pages are empty.");
	});
});

describe("fonts", () => {
	test("standard fonts are not embedded, and pages are counted", async () => {
		const pdf = await PDFDocument.create();
		const font = await pdf.embedFont(StandardFonts.TimesRoman);
		pdf.addPage().drawText("one", { font });
		pdf.addPage();
		pdf.addPage().drawText("three", { font });
		const { fonts } = await report(pdf);
		expect(fonts).toMatchObject([{ name: "Times-Roman", type: "Type 1", embedded: false, standard: true, pages: [1, 3] }]);
		expect(fontVerdict(fonts)).toContain("1 font is not embedded, but only standard fonts");
	});
	test("verdicts", () => {
		const font = { name: "Mangal", type: "TrueType", embedded: false, subset: false, standard: false, readable: true, bytes: 0, pages: [1] };
		expect(fontVerdict([])).toContain("no fonts");
		expect(fontVerdict([font])).toContain("Mangal will be replaced on devices without it");
		expect(fontVerdict([{ ...font, embedded: true }])).toStartWith("The only font is embedded");
	});
});

describe("images", () => {
	test("resolution comes from the shown size", async () => {
		const pdf = await PDFDocument.create();
		// A 1 × 1 PNG, shown 36 points wide: 1 pixel on half an inch.
		const png = await pdf.embedPng("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC");
		pdf.addPage().drawImage(png, { width: 36, height: 36 });
		const { images, colors } = await report(pdf);
		expect(images).toMatchObject([{ width: 1, height: 1, color: "RGB", ppi: 2, pages: [1] }]);
		expect(colors).toMatchObject([{ family: "RGB", uses: ["images"] }]);
	});
});

describe("details", () => {
	test("version, sizes, attachments and scripts", async () => {
		const pdf = await PDFDocument.create();
		const page = pdf.addPage([612, 792]);
		page.node.set(PDFName.of("UserUnit"), PDFNumber.of(2));
		await pdf.attach(new Uint8Array([1, 2, 3]), "a.bin");
		pdf.catalog.set(PDFName.of("OpenAction"), pdf.context.obj({ S: "JavaScript", JS: PDFString.of("app.alert(1)") }));
		pdf.catalog.set(PDFName.of("MarkInfo"), pdf.context.obj({ Marked: true }));
		const found = await report(pdf);
		expect(found).toMatchObject({ version: "1.7", pages: 1, attachments: 1, hasJavaScript: true, tagged: true, fastWebView: "no", appendedSaves: 0, sizes: [{ width: 1224, height: 1584 }] });
		expect(found.parts.reduce((sum, part) => sum + part.bytes, 0)).toBe(found.bytes);
	});
	test("changes appended to the file are counted", async () => {
		const pdf = await PDFDocument.create();
		pdf.addPage();
		const bytes = await pdf.save({ useObjectStreams: false });
		const appended = new Uint8Array([...bytes, ...new TextEncoder().encode("\nstartxref\n0\n%%EOF")]);
		expect((await analysePdf(pdf, appended)).appendedSaves).toBe(1);
	});
	test("PDF/A is read from the metadata", async () => {
		const pdf = await PDFDocument.create();
		pdf.addPage();
		const xmp = '<rdf:Description pdfaid:part="2" pdfaid:conformance="B"/>';
		pdf.catalog.set(PDFName.of("Metadata"), pdf.context.register(pdf.context.stream(xmp, { Type: "Metadata", Subtype: "XML" })));
		expect((await report(pdf)).standards).toEqual(["PDF/A-2b"]);
	});
	test("report text", async () => {
		const pdf = await PDFDocument.create();
		pdf.addPage([595.28, 841.89]);
		const found = await report(pdf);
		expect(Object.fromEntries(overview(found, true))).toMatchObject({ Pages: "1", Protection: "Encrypted", "Page size": "1 × A4 Portrait, 210.0 × 297.0 mm (page 1)" });
		expect(reportText("a.pdf", found, false)).toContain("WHERE THE BYTES GO");
	});
	test("page lists", () => {
		expect(pagesLabel([1, 2, 3], 3)).toBe("all 3 pages");
		expect(pagesLabel([1], 1)).toBe("page 1");
		expect(pagesLabel([1, 4, 5, 6], 9)).toBe("pages 1, 4-6");
		expect(pagesLabel([], 9)).toBe("no page");
	});
});
