import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import * as lib from "pdf-lib";
import { invisibleFont, layerFonts } from "../../src/lib/pdf/invisible-font";
import { OCR_BYTES, OCR_LANGUAGES, cleanReading, likelyOcrLanguage, ocrCodes, tidyLetters } from "../../src/lib/ocr/languages";

const line = (text: string, confidence: number, y0: number, y1: number) => ({ text, confidence, bbox: { x0: 0, y0, x1: 100, y1 } });

describe("languages of the text recognition", () => {
	test("every data file has a size, a package and a place in the copy script", () => {
		const packages = JSON.parse(readFileSync("package.json", "utf8")).dependencies as Record<string, string>;
		const script = readFileSync("scripts/copy-vendor-assets.mjs", "utf8");
		const codes = new Set(OCR_LANGUAGES.flatMap((language) => language.codes));
		expect(OCR_LANGUAGES).toHaveLength(16);
		expect([...codes].sort()).toEqual(Object.keys(OCR_BYTES).sort());
		for (const code of codes) {
			expect(packages[`@tesseract.js-data/${code}`], code).toBeDefined();
			expect(script).toMatch(new RegExp(`\\b${code}\\b`));
		}
	});

	test("the choice starts with the language of the browser", () => {
		expect(likelyOcrLanguage("hi-IN")).toBe("Hindi and English");
		expect(likelyOcrLanguage("en-IN")).toBe("English");
		expect(likelyOcrLanguage("ja")).toBe("English");
		expect(ocrCodes("Tamil and English")).toEqual(["eng", "tam"]);
		expect(ocrCodes(undefined)).toEqual(["eng"]);
	});

	test("Malayalam letters come out the way keyboards write them", () => {
		expect(tidyLetters("വിദ്യാര\u0d4d\u200dത്ഥികള\u0d4d\u200d")).toBe("വിദ്യാർത്ഥികൾ");
		expect(tidyLetters("ക\u0d4d\u200cഷ മലയാളം\u200c.")).toBe("ക\u0d4d\u200cഷ മലയാളം.");
	});

	test("signs read a second time as a line of their own are dropped", () => {
		const real = line("ગુજરાત ભારતનું એક રાજ્ય છે.\n", 92, 20, 60);
		const echo = line("~ . '\n", 12, 15, 30);
		const next = line("મોટું શહેર છે.\n", 90, 70, 110);
		const page = { text: echo.text + real.text + next.text, blocks: [{ paragraphs: [{ lines: [echo, real, next] }] }] };
		const clean = cleanReading(page);
		expect(clean.text).toBe(real.text + next.text);
		expect(clean.blocks![0].paragraphs[0].lines).toEqual([real, next]);
		const english = { text: "a\nb\n", blocks: [{ paragraphs: [{ lines: [line("a\n", 10, 0, 10), line("b\n", 90, 0, 10)] }] }] };
		expect(cleanReading(english)).toBe(english);
	});
});

test("invisible words can be copied in any script", async () => {
	const pdf = await lib.PDFDocument.create();
	const fontFor = await layerFonts(pdf, lib);
	expect(fontFor("Straße").font.name).toStartWith("Helvetica");
	const words = ["आवेदन", "元", "பள்ளி", "PAN"];
	expect(fontFor("😀").width).toBe(0);
	expect(fontFor("भारत😀").width).toBe(2);
	const page = pdf.addPage([300, 300]);
	const keys = new Map<unknown, lib.PDFName>();
	page.pushOperators(lib.beginText(), lib.setTextRenderingMode(lib.TextRenderingMode.Invisible));
	words.forEach((word, i) => {
		const { font, code, width } = fontFor(word);
		expect(width).toBeGreaterThan(0);
		if (!keys.has(font)) keys.set(font, page.node.newFontDictionary(font.name, font.ref));
		page.pushOperators(lib.setFontAndSize(keys.get(font)!, 12), lib.setTextMatrix(1, 0, 0, 1, 20, 250 - i * 30), lib.showText(code));
	});
	page.pushOperators(lib.endText());
	const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
	const opened = await pdfjs.getDocument({ data: await pdf.save(), verbosity: 0 }).promise;
	const { items } = await (await opened.getPage(1)).getTextContent();
	expect(items.flatMap((item) => ("str" in item && item.str.trim() ? [item.str] : []))).toEqual(words);
});

test("the box font is a sound TrueType file", async () => {
	const pdf = await lib.PDFDocument.create();
	const { ref } = invisibleFont(pdf, lib);
	const type0 = pdf.context.lookup(ref, lib.PDFDict);
	const descendant = type0.lookup(lib.PDFName.of("DescendantFonts"), lib.PDFArray).lookup(0, lib.PDFDict);
	const stream = descendant.lookup(lib.PDFName.of("FontDescriptor"), lib.PDFDict).lookup(lib.PDFName.of("FontFile2"), lib.PDFRawStream);
	const file = lib.decodePDFRawStream(stream).decode();
	const view = new DataView(file.buffer, file.byteOffset, file.byteLength);
	const tables = new Map(Array.from({ length: view.getUint16(4) }, (_, i) => {
		const at = 12 + i * 16;
		return [String.fromCharCode(...file.slice(at, at + 4)), { at: view.getUint32(at + 8), size: view.getUint32(at + 12) }] as const;
	}));
	const { at, size } = tables.get("glyf")!;
	const loca = tables.get("loca")!;
	expect(view.getUint16(loca.at + 4) * 2).toBe(size);
	expect(view.getUint16(loca.at + 2)).toBe(0);
	expect([view.getInt16(at), view.getInt16(at + 6), view.getInt16(at + 8)]).toEqual([1, 500, 1000]);
	for (const { at: start } of tables.values()) expect(start % 4).toBe(0);
});
