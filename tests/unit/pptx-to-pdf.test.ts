import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { DOMParser } from "@xmldom/xmldom";
import { PDFArray, PDFDocument, PDFName, PDFRawStream, decodePDFRawStream } from "pdf-lib";
import { guides, shapeGeometry } from "../../src/lib/pptx/geometry";
import { type Palette, readColour, type XmlParser } from "../../src/lib/pptx/package";
import { autoNumber } from "../../src/lib/pptx/text";
import { slidesToPdf } from "../../src/lib/pptx/to-pdf";

const font = (name: string) => new Uint8Array(readFileSync(fileURLToPath(new URL(`../../node_modules/pdfjs-dist/standard_fonts/LiberationSans-${name}.ttf`, import.meta.url))));
const files = { regular: font("Regular"), bold: font("Bold"), italic: font("Italic"), boldItalic: font("BoldItalic") };
const parser = new DOMParser({ onError: () => {} }) as unknown as XmlParser;

const NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const xml = (text: string) => new TextEncoder().encode(text);
const element = (text: string) => parser.parseFromString(text.replace(/^<([\w:]+)/, `<$1 ${NS}`), "application/xml").documentElement;
const rels = (...items: [string, string, string][]) => xml(`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${items.map(([id, type, target]) => `<Relationship Id="${id}" Type="${REL}/${type}" Target="${target}"${/^http/.test(target) ? ' TargetMode="External"' : ""}/>`).join("")}</Relationships>`);
const box = (x: number, y: number, w: number, h: number, extra = "") => `<a:xfrm${extra}><a:off x="${x * 12700}" y="${y * 12700}"/><a:ext cx="${w * 12700}" cy="${h * 12700}"/></a:xfrm>`;
const shape = (properties: string, text = "", ph = "") => `<p:sp><p:nvSpPr><p:cNvPr id="2" name="x"/><p:cNvSpPr/><p:nvPr>${ph}</p:nvPr></p:nvSpPr><p:spPr>${properties}</p:spPr>${text ? `<p:txBody><a:bodyPr lIns="0" tIns="0" rIns="0" bIns="0"/><a:lstStyle/>${text}</p:txBody>` : ""}</p:sp>`;
const tree = (tag: string, body: string, extra = "", attributes = "") => xml(`<p:${tag} ${NS}${attributes}><p:cSld>${extra}<p:spTree><p:nvGrpSpPr/><p:grpSpPr/>${body}</p:spTree></p:cSld>${tag === "sldMaster" ? '<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1"/><p:txStyles><p:titleStyle><a:lvl1pPr algn="ctr"><a:defRPr sz="4000"/></a:lvl1pPr></p:titleStyle><p:bodyStyle/><p:otherStyle/></p:txStyles>' : ""}</p:${tag}>`);

/** A deck of 720 x 540 points with one master, one layout and the given slides. */
function deck(slides: { body: string; attributes?: string }[], slideRels: [string, string, string][] = []) {
	const entries: Record<string, Uint8Array> = {
		"_rels/.rels": rels(["rId1", "officeDocument", "ppt/presentation.xml"]),
		"ppt/presentation.xml": xml(`<p:presentation ${NS}><p:sldIdLst>${slides.map((_, i) => `<p:sldId id="${256 + i}" r:id="s${i}"/>`).join("")}</p:sldIdLst><p:sldSz cx="9144000" cy="6858000"/></p:presentation>`),
		"ppt/_rels/presentation.xml.rels": rels(...slides.map((_, i): [string, string, string] => [`s${i}`, "slide", `slides/slide${i + 1}.xml`])),
		"ppt/theme/theme1.xml": xml(`<a:theme ${NS}><a:themeElements><a:clrScheme name="x"><a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1><a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1><a:accent1><a:srgbClr val="4472C4"/></a:accent1></a:clrScheme><a:fontScheme name="x"><a:majorFont><a:latin typeface="Arial"/></a:majorFont><a:minorFont><a:latin typeface="Arial"/></a:minorFont></a:fontScheme></a:themeElements></a:theme>`),
		"ppt/slideMasters/slideMaster1.xml": tree("sldMaster", shape(box(0, 500, 720, 40) + '<a:prstGeom prst="rect"/><a:solidFill><a:schemeClr val="accent1"/></a:solidFill>'), '<p:bg><p:bgPr><a:solidFill><a:srgbClr val="F0F0F0"/></a:solidFill></p:bgPr></p:bg>'),
		"ppt/slideMasters/_rels/slideMaster1.xml.rels": rels(["rId1", "theme", "../theme/theme1.xml"]),
		"ppt/slideLayouts/slideLayout1.xml": tree("sldLayout", shape(box(60, 40, 600, 80), "<a:p><a:r><a:t>Click to edit</a:t></a:r></a:p>", '<p:ph type="title"/>')),
		"ppt/slideLayouts/_rels/slideLayout1.xml.rels": rels(["rId1", "slideMaster", "../slideMasters/slideMaster1.xml"]),
	};
	for (const [i, { body, attributes }] of slides.entries()) {
		entries[`ppt/slides/slide${i + 1}.xml`] = tree("sld", body, "", attributes);
		entries[`ppt/slides/_rels/slide${i + 1}.xml.rels`] = rels(["rId1", "slideLayout", "../slideLayouts/slideLayout1.xml"], ...slideRels);
	}
	return entries;
}

const convert = (entries: Record<string, Uint8Array>, withHidden = false) =>
	slidesToPdf(entries, { parser, files, painter: null, picture: async () => null }, { pick: (count) => Array.from({ length: count }, (_, i) => i), withHidden, title: "Deck" });

async function operators(bytes: Uint8Array, page = 0): Promise<string> {
	const pdf = await PDFDocument.load(bytes);
	const stream = pdf.context.lookup(pdf.getPage(page).node.get(PDFName.of("Contents"))) as PDFRawStream;
	return new TextDecoder("latin1").decode(decodePDFRawStream(stream).decode());
}

describe("pptx-to-pdf", () => {
	test("places a title where the layout puts it, in the size and alignment of the master", async () => {
		const { bytes, report } = await convert(deck([{ body: shape("", "<a:p><a:r><a:t>Hi</a:t></a:r></a:p>", '<p:ph type="title"/>') }]));
		expect(report.pages).toBe(1);
		const page = await operators(bytes);
		// Background of the master, then its bar in accent 1, 40 points high at the bottom.
		expect(page).toContain("0.941 0.941 0.941 rg 0 540 m");
		expect(page).toContain("0.267 0.447 0.769 rg 0 40 m 720 40 l 720 0 l 0 0 l");
		// "Hi" is (722 + 222) / 1000 x 40 = 37.76 points wide, centred in 60 to 660.
		expect(page).toMatch(/BT 341\.1\d+ [\d.]+ Td \/U 40 Tf/);
		// The prompt text of the layout is never printed.
		expect(page.match(/ Td /g)?.length).toBe(1);
	});

	test("scales and moves shapes with their group", async () => {
		const group = `<p:grpSp><p:nvGrpSpPr><p:cNvPr id="4" name="g"/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="1270000" y="1270000"/><a:ext cx="2540000" cy="1270000"/><a:chOff x="0" y="0"/><a:chExt cx="1270000" cy="1270000"/></a:xfrm></p:grpSpPr>${shape(box(50, 0, 50, 100) + '<a:prstGeom prst="rect"/><a:solidFill><a:srgbClr val="FF0000"/></a:solidFill>')}</p:grpSp>`;
		const page = await operators((await convert(deck([{ body: group }]))).bytes);
		// The group is twice as wide as its inside: 50..100 becomes 200..300; y 100..200 from the top is 440..340 from the bottom.
		expect(page).toContain("1 0 0 rg 200 440 m 300 440 l 300 340 l 200 340 l");
	});

	test("turns a shape clockwise around its middle", async () => {
		const page = await operators((await convert(deck([{ body: shape(box(100, 100, 100, 100, ' rot="5400000"') + '<a:prstGeom prst="rect"/><a:solidFill><a:srgbClr val="00FF00"/></a:solidFill>') }]))).bytes);
		// 90 degrees clockwise: x' = y - 390 + 150, y' = -(x - 150) + 390.
		expect(page).toContain("q 0 -1 1 0 -240 540 cm");
	});

	test("leaves hidden slides out and marks charts", async () => {
		const chart = `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="5" name="c"/></p:nvGraphicFramePr>${box(100, 100, 200, 100).replace(/a:xfrm/g, "p:xfrm")}<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"/></a:graphic></p:graphicFrame>`;
		const entries = deck([{ body: "" }, { body: "", attributes: ' show="0"' }, { body: chart }]);
		const { report } = await convert(entries);
		expect([report.pages, report.hidden, report.charts]).toEqual([2, 1, [3]]);
		expect((await convert(entries, true)).report.pages).toBe(3);
	});

	test("keeps web links on the page", async () => {
		const text = '<a:p><a:r><a:rPr sz="2000"><a:hlinkClick r:id="rId9"/></a:rPr><a:t>Site</a:t></a:r></a:p>';
		const { bytes } = await convert(deck([{ body: shape(box(100, 100, 200, 50), text) }], [["rId9", "hyperlink", "https://example.org/a"]]));
		const pdf = await PDFDocument.load(bytes);
		const annotations = pdf.getPage(0).node.lookup(PDFName.of("Annots"), PDFArray);
		expect(annotations.size()).toBe(1);
		expect(String(pdf.context.lookup(annotations.get(0)))).toContain("https://example.org/a");
	});

	test("applies colour changes of the theme", () => {
		const palette: Palette = { map: new Map([["tx1", "dk1"]]), theme: { colours: new Map([["dk1", "000000"], ["accent1", "4472C4"]]), major: "", minor: "", fills: [], backgrounds: [], lines: [], part: null } };
		const read = (text: string) => readColour(element(text), palette)?.hex;
		expect(read('<a:schemeClr val="accent1"/>')).toBe("4472c4");
		// "Black, 50% lighter" is mid gray: 0 + 0.5.
		expect(read('<a:schemeClr val="tx1"><a:lumMod val="50000"/><a:lumOff val="50000"/></a:schemeClr>')).toBe("808080");
		// PowerPoint shows accent 1 of the Office theme, 40% lighter, as 8FAADC (143, 170, 220).
		const light = read('<a:schemeClr val="accent1"><a:lumMod val="60000"/><a:lumOff val="40000"/></a:schemeClr>') ?? "";
		for (const [i, value] of [143, 170, 220].entries()) expect(Math.abs(Number.parseInt(light.slice(i * 2, i * 2 + 2), 16) - value)).toBeLessThanOrEqual(1);
	});

	test("counts lists the way PowerPoint labels them", () => {
		expect([1, 4, 9, 14].map((n) => autoNumber("romanUcPeriod", n))).toEqual(["I.", "IV.", "IX.", "XIV."]);
		expect([1, 26, 27].map((n) => autoNumber("alphaLcParenR", n))).toEqual(["a)", "z)", "aa)"]);
		expect(autoNumber("arabicParenBoth", 3)).toBe("(3)");
	});

	test("draws custom outlines and works out their guides", () => {
		const custom = element('<a:spPr><a:custGeom><a:pathLst><a:path w="200" h="100"><a:moveTo><a:pt x="0" y="0"/></a:moveTo><a:lnTo><a:pt x="200" y="100"/></a:lnTo><a:close/></a:path></a:pathLst></a:custGeom></a:spPr>');
		expect(shapeGeometry(custom, 50, 40).outlines[0].commands).toEqual([["M", 0, 0], ["L", 50, 40], ["Z"]]);
		const value = guides([element('<a:gd name="x1" fmla="*/ w 1 4"/>'), element('<a:gd name="x2" fmla="+- w 0 x1"/>'), element('<a:gd name="x3" fmla="pin 0 x2 50"/>')], 80, 40);
		expect([value("x1"), value("x2"), value("x3"), value("hc")]).toEqual([20, 60, 50, 40]);
	});

	test("draws the arrow shape with its default proportions", () => {
		const arrow = element('<a:spPr><a:prstGeom prst="rightArrow"/></a:spPr>');
		// Shaft half as thick as the box, head half as long as the short side.
		expect(shapeGeometry(arrow, 100, 40).outlines[0].commands).toEqual([["M", 0, 30], ["L", 0, 10], ["L", 80, 10], ["L", 80, 0], ["L", 100, 20], ["L", 80, 40], ["L", 80, 30], ["Z"]]);
	});
});
