import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { DOMParser } from "@xmldom/xmldom";
import * as harfbuzz from "harfbuzzjs";
import { normalizeText } from "../../src/lib/epub/characters";
import type { FontFiles } from "../../src/lib/epub/fonts";
import { INDIC_SCRIPTS, indicPieces, indicScripts, type Shaper, syllables } from "../../src/lib/epub/indic";
import { documentPdf, htmlToBook } from "../../src/lib/pdf/html-book";
import { textToPdf } from "../../src/lib/pdf/text-to-pdf";

const file = (...parts: string[]) => new Uint8Array(readFileSync(path.join(import.meta.dir, "../../node_modules", ...parts)));
const liberation = (style: string) => file("pdfjs-dist/standard_fonts", `LiberationSans-${style}.ttf`);
const noto = (script: string, folder: string) => file(`@expo-google-fonts/noto-sans-${script.toLowerCase()}`, folder, `NotoSans${script}_${folder}.ttf`);
const loadFonts = async (): Promise<FontFiles> => ({ regular: liberation("Regular"), bold: liberation("Bold"), italic: liberation("Italic"), boldItalic: liberation("BoldItalic") });
const loadIndic = async (scripts: string[]) => ({
	shaper: harfbuzz as unknown as Shaper,
	files: new Map(scripts.map((script) => [script, { regular: noto(script, "400Regular"), bold: noto(script, "700Bold") }])),
});

/** What a reader copies out of the PDF. */
async function copied(bytes: Uint8Array): Promise<string> {
	const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
	const document = await getDocument({ data: bytes.slice(), verbosity: 0 }).promise;
	let text = "";
	for (let number = 1; number <= document.numPages; number++) {
		const { items } = await (await document.getPage(number)).getTextContent();
		text += items.map((item) => ("str" in item ? item.str + (item.hasEOL ? "\n" : "") : "")).join("");
	}
	return text;
}

const SAMPLES: Record<string, string> = {
	Devanagari: "हिन्दी राजभाषा है। क्षत्रिय, ज्ञान, प्रार्थना, विद्यार्थी, ट्रेन, हृदय, रुपये",
	Bengali: "বাংলা রাষ্ট্রভাষা। ক্ষমতা, প্রার্থনা, স্ত্রী, কোন, সৌন্দর্য",
	Gurmukhi: "ਪੰਜਾਬੀ ਭਾਸ਼ਾ ਹੈ। ਪ੍ਰਕਾਸ਼, ਵਿਦਿਆਰਥੀ",
	Gujarati: "ગુજરાતી ભાષા. ક્ષમા, પ્રાર્થના, વિદ્યાર્થી",
	Oriya: "ଓଡ଼ିଆ ଭାଷା। କ୍ଷମା, ପ୍ରାର୍ଥନା",
	Tamil: "தமிழ் மொழி. கொண்டாட்டம், வெளியீடு, ஸ்ரீ",
	Telugu: "తెలుగు భాష. ప్రార్థన, విద్యార్థి, స్త్రీ",
	Kannada: "ಕನ್ನಡ ಭಾಷೆ. ಪ್ರಾರ್ಥನೆ, ವಿದ್ಯಾರ್ಥಿ",
	Malayalam: "മലയാളം ഭാഷ. പ്രാർത്ഥന, വിദ്യാർത്ഥി",
};
const words = (text: string) => normalizeText(text).split(/\s+/).filter(Boolean);

describe("Indian scripts", () => {
	test("a word is cut where the script changes, and shared signs stay with their neighbour", () => {
		expect(indicPieces("(हिन्दी)2026।")).toEqual([
			{ script: "", text: "(" },
			{ script: "Devanagari", text: "हिन्दी" },
			{ script: "", text: ")2026" },
			{ script: "Devanagari", text: "।" },
		]);
		expect(indicPieces("ভাষা।")).toEqual([{ script: "Bengali", text: "ভাষা।" }]);
		expect(indicPieces("₹500")).toEqual([{ script: "Devanagari", text: "₹" }, { script: "", text: "500" }]);
		expect(indicScripts(Array.from("தமிழ் ₹ text", (c) => c.codePointAt(0) as number)).sort()).toEqual(["Devanagari", "Tamil"]);
		expect(indicScripts([0x964])).toEqual(["Devanagari"]);
		expect(indicScripts([0x41, 0x200d])).toEqual([]);
	});

	test("the joiners stay inside Indian words and go elsewhere", () => {
		expect(normalizeText("र्\u200dय a\u200db")).toBe("र्\u200dय ab");
	});

	test("a long word breaks between syllables", () => {
		expect(syllables("abc")).toEqual(["a", "b", "c"]);
		expect(syllables("किताब")).toEqual(["कि", "ता", "ब"]);
	});

	test("the build copies the fonts of every script", () => {
		const copy = readFileSync(path.join(import.meta.dir, "../../scripts/copy-vendor-assets.mjs"), "utf8");
		for (const { id } of INDIC_SCRIPTS) expect(copy).toContain(`"${id}"`);
	});

	test("a document in nine scripts becomes text that can be copied word for word", async () => {
		const html = Object.values(SAMPLES).map((text) => `<p>${text} <b>${text}</b></p>`).join("");
		const tools = { parser: new DOMParser({ onError: () => {} }), loadFonts, loadIndic, prepareImage: async () => null };
		const book = await htmlToBook({ html: `${html}<p>कुल ₹ 1,250 <i>total</i></p>`, images: new Map(), title: "नमूना" }, tools);
		expect(book.characters.missing).toBe(0);
		const made = await documentPdf(book, { pageWidth: 595, pageHeight: 842, margin: 50, fontSize: 12, family: "serif", justify: true, pageNumbers: false }, tools, "test");
		const got = new Set(words(await copied(made.bytes)));
		for (const text of [...Object.values(SAMPLES), "कुल ₹ 1,250 total"]) expect(words(text).filter((word) => !got.has(word))).toEqual([]);
	});

	test("without the extra fonts the letters count as missing", async () => {
		const book = await htmlToBook({ html: "<p>नमस्ते</p>", images: new Map(), title: "" }, { parser: new DOMParser({ onError: () => {} }), loadFonts, prepareImage: async () => null });
		expect(book.characters.missing).toBeGreaterThan(0);
	});

	test("a plain text file keeps its words, also in a narrow column", async () => {
		const text = `${SAMPLES.Devanagari} and English ₹ 1,250\n${"अन्तर्राष्ट्रीयकरणसम्बन्धीविश्वविद्यालय".repeat(4)}`;
		const files = { ...(await loadFonts()), indic: await loadIndic(["Devanagari"]) };
		const { bytes, scripts } = await textToPdf(text, { page: [300, 400], font: "Sans", title: "", size: 12, margin: 30 }, files, null);
		expect(scripts).toEqual([]);
		const got = await copied(bytes);
		for (const word of words(SAMPLES.Devanagari)) expect(words(got)).toContain(word);
		expect(got).toContain("₹");
		expect(got.replace(/\s/g, "")).toContain("अन्तर्राष्ट्रीयकरणसम्बन्धीविश्वविद्यालय".repeat(4));
	});
});
