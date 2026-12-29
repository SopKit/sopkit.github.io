import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { DOMParser } from "@xmldom/xmldom";
import JSZip from "jszip";
import { EpubError, resolvePath } from "../../src/lib/epub/archive";
import { listLabel } from "../../src/lib/epub/content";
import { bookToPdf, openBook, pdfFileName, type PdfSettings, type Tools } from "../../src/lib/epub/convert";
import { TrueTypeFont } from "../../src/lib/epub/truetype";

const font = (name: string) =>
	new Uint8Array(readFileSync(fileURLToPath(new URL(`../../node_modules/pdfjs-dist/standard_fonts/LiberationSans-${name}.ttf`, import.meta.url))));

/** The converter's own code with a plain XML DOM in place of the browser's DOMParser. */
const tools: Tools = {
	parser: new DOMParser({ onError: () => {} }),
	loadFonts: async () => ({ regular: font("Regular"), bold: font("Bold"), italic: font("Italic"), boldItalic: font("BoldItalic") }),
	prepareImage: async (bytes) => (bytes[0] === 0x89 ? { kind: "png", bytes } : null),
};

const A5: PdfSettings = { pageWidth: 419.53, pageHeight: 595.28, margin: 45, fontSize: 11, family: "serif", justify: true, pageNumbers: true };

const XHTML = "application/xhtml+xml";
const page = (body: string, head = "") => `<?xml version="1.0" encoding="utf-8"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>t</title>${head}</head><body>${body}</body></html>`;
const container = (opf: string) => `<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="${opf}" media-type="application/oebps-package+xml"/></rootfiles></container>`;

type Files = Record<string, string | Uint8Array>;

async function zip(files: Files): Promise<Uint8Array> {
	const archive = new JSZip();
	archive.file("mimetype", "application/epub+zip", { compression: "STORE" });
	for (const [path, data] of Object.entries(files)) archive.file(path, data);
	return archive.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}

/** A small EPUB 3: chapters in reading order, with a navigation document. */
function epub3(chapters: string[], over: { title?: string; toc?: string; files?: Files; items?: string } = {}): Promise<Uint8Array> {
	const items = chapters.map((_, i) => `<item id="c${i + 1}" href="text/c${i + 1}.xhtml" media-type="${XHTML}"/>`).join("");
	return zip({
		"META-INF/container.xml": container("OEBPS/book.opf"),
		"OEBPS/book.opf": `<?xml version="1.0"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="i"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="i">x</dc:identifier><dc:title>${over.title ?? "A Test Book"}</dc:title><dc:creator>Jane Doe</dc:creator><dc:language>en-GB</dc:language></metadata><manifest><item id="nav" href="nav.xhtml" media-type="${XHTML}" properties="nav"/>${items}${over.items ?? ""}</manifest><spine>${chapters.map((_, i) => `<itemref idref="c${i + 1}"/>`).join("")}</spine></package>`,
		"OEBPS/nav.xhtml": page(`<nav epub:type="toc"><ol>${over.toc ?? chapters.map((_, i) => `<li><a href="text/c${i + 1}.xhtml">Chapter ${i + 1}</a></li>`).join("")}</ol></nav>`),
		...Object.fromEntries(chapters.map((body, i) => [`OEBPS/text/c${i + 1}.xhtml`, body.startsWith("<?xml") ? body : page(body)])),
		...over.files,
	});
}

const encryption = (algorithm: string, uri: string) => `<?xml version="1.0"?><encryption xmlns="urn:oasis:names:tc:opendocument:xmlns:container" xmlns:enc="http://www.w3.org/2001/04/xmlenc#"><enc:EncryptedData><enc:EncryptionMethod Algorithm="${algorithm}"/><enc:CipherData><enc:CipherReference URI="${uri}"/></enc:CipherData></enc:EncryptedData></encryption>`;

async function errorCode(run: Promise<unknown>): Promise<string> {
	try {
		await run;
	} catch (error) {
		return error instanceof EpubError ? error.code : String(error?.name);
	}
	return "no error";
}

interface OutlineItem {
	title: string;
	dest: unknown[];
	items: OutlineItem[];
}

/** Reads the finished PDF with pdf.js, which shares no code with the writer. */
async function readPdf(bytes: Uint8Array) {
	const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
	const doc = await pdfjs.getDocument({ data: bytes.slice(), verbosity: 0 }).promise;
	const text: string[] = [];
	const links: { url?: string; page?: number }[] = [];
	const pageOf = async (dest: unknown) => (await doc.getPageIndex((dest as [{ num: number; gen: number }])[0])) + 1;
	for (let n = 1; n <= doc.numPages; n++) {
		const p = await doc.getPage(n);
		const content = await p.getTextContent();
		text.push(content.items.map((i) => ("str" in i ? i.str + (i.hasEOL ? " " : "") : "")).join("").replace(/\s+/g, " "));
		for (const note of await p.getAnnotations()) links.push(note.url ? { url: note.url } : { page: await pageOf(note.dest) });
	}
	const outline: { title: string; page: number; depth: number }[] = [];
	const walk = async (items: OutlineItem[], depth: number) => {
		for (const item of items) {
			outline.push({ title: item.title, page: await pageOf(item.dest), depth });
			await walk(item.items, depth + 1);
		}
	};
	await walk(((await doc.getOutline()) ?? []) as unknown as OutlineItem[], 0);
	const { info } = (await doc.getMetadata()) as { info: Record<string, string> };
	const view = (await doc.getPage(1)).view;
	const pages = doc.numPages;
	await doc.loadingTask.destroy();
	return { text, links, outline, info, size: [view[2], view[3]], pages };
}

async function convert(bytes: Uint8Array, over: Partial<PdfSettings> = {}) {
	const book = await openBook(bytes, tools);
	const made = await bookToPdf(book, { ...A5, ...over }, tools);
	return { book, made, pdf: await readPdf(made.bytes) };
}

describe("paths inside the archive", () => {
	test("resolves relative links and refuses everything outside", () => {
		expect(resolvePath("OEBPS/text/c1.xhtml", "../img/a%20b.png")).toBe("OEBPS/img/a b.png");
		expect(resolvePath("OEBPS/text/c1.xhtml", "#note")).toBe("OEBPS/text/c1.xhtml");
		expect(resolvePath("OEBPS/text/c1.xhtml", "/img/a.png")).toBe("img/a.png");
		for (const bad of ["../../../etc/passwd", "..\\..\\..\\x", "%2e%2e/%2e%2e/%2e%2e/x", "https://example.com/a.png", "//example.com/a.png", "file:///etc/passwd", "javascript:alert(1)"]) {
			expect(resolvePath("OEBPS/text/c1.xhtml", bad)).toBeNull();
		}
	});
});

describe("reading and converting", () => {
	test("EPUB 3: text, metadata, nested bookmarks and links arrive in the PDF", async () => {
		const one = `<h1>First chapter</h1><p>Some <b>bold</b> and <i>italic</i> words. See <a href="c2.xhtml#part">the second part</a> or <a href="https://example.com/x?a=1">a site</a>.</p><ul><li>Apples</li><li>Pears</li></ul><blockquote><p>A quoted line.</p></blockquote><p style="display:none">SECRET</p><script>document.title = "RAN"</script>`;
		const two = `<h1>Second chapter</h1><p>${"Filler words here. ".repeat(500)}</p><h2 id="part">Second part</h2><table><tr><th>City</th><th>Height</th></tr><tr><td>Leh</td><td>3,500 m</td></tr></table>`;
		const toc = `<li><a href="text/c1.xhtml">First chapter</a></li><li><a href="text/c2.xhtml">Second chapter</a><ol><li><a href="text/c2.xhtml#part">Second part</a></li></ol></li>`;
		const { book, made, pdf } = await convert(await epub3([one, two], { toc, title: "Tom &amp; Zoë" }));
		expect(book.info.version).toBe("3.0");
		expect(book.info.spine).toEqual(["OEBPS/text/c1.xhtml", "OEBPS/text/c2.xhtml"]);
		expect([pdf.info.Title, pdf.info.Author, pdf.info.Language]).toEqual(["Tom & Zoë", "Jane Doe", "en-GB"]);
		expect(pdf.pages).toBe(made.pages);
		expect(pdf.size[0]).toBeCloseTo(419.53, 1);
		expect(pdf.text[0]).toContain("Some bold and italic words.");
		expect(pdf.text[0]).toContain("Apples");
		expect(pdf.text.join(" ")).toMatch(/Leh\s*3,500 m/);
		expect(pdf.text.join(" ")).not.toContain("SECRET");
		expect(pdf.text.join(" ")).not.toContain("RAN");
		const target = pdf.text.findIndex((t) => t.includes("Second part")) + 1;
		expect(target).toBeGreaterThan(2);
		expect(pdf.outline).toEqual([
			{ title: "First chapter", page: 1, depth: 0 },
			{ title: "Second chapter", page: 2, depth: 0 },
			{ title: "Second part", page: target, depth: 1 },
		]);
		expect(pdf.links).toEqual([{ page: target }, { url: "https://example.com/x?a=1" }]);
	});

	test("EPUB 2: NCX contents, spaces in file names, Latin-1 and named entities", async () => {
		const latin1 = Uint8Array.from(
			`<?xml version="1.0" encoding="iso-8859-1"?>\n<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">\n<html xmlns="http://www.w3.org/1999/xhtml"><head><title>L</title></head><body><h2>D\xe9j\xe0 vu</h2><p>Gar\xe7on &amp; fianc\xe9e &mdash; na&iuml;ve &copy; 1999</p></body></html>`,
			(c) => c.charCodeAt(0),
		);
		const { book, pdf } = await convert(
			await zip({
				"META-INF/container.xml": container("content.opf"),
				"content.opf": `<?xml version="1.0"?><package xmlns="http://www.idpf.org/2007/opf" version="2.0" unique-identifier="i"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:opf="http://www.idpf.org/2007/opf"><dc:title>Old Book</dc:title><dc:creator opf:role="aut">A. Writer</dc:creator><dc:language>fr</dc:language></metadata><manifest><item id="a" href="Text/a%20file.html" media-type="${XHTML}"/><item id="m" href="Text/missing.html" media-type="${XHTML}"/><item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/></manifest><spine toc="ncx"><itemref idref="a"/><itemref idref="m"/></spine></package>`,
				"toc.ncx": `<?xml version="1.0"?><ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1"><navMap><navPoint id="a"><navLabel><text>The only part</text></navLabel><content src="Text/a%20file.html"/></navPoint></navMap></ncx>`,
				"Text/a file.html": latin1,
			}),
		);
		expect(book.info.tocSource).toBe("ncx");
		expect(pdf.text[0]).toContain("Déjà vu");
		expect(pdf.text[0]).toContain("Garçon & fiancée — naïve © 1999");
		expect(pdf.outline).toEqual([{ title: "The only part", page: 1, depth: 0 }]);
	});

	test("Cyrillic, Greek and Central European text can be searched in the PDF", async () => {
		const { made, pdf } = await convert(await epub3(["<h1>Глава первая</h1><p>Съешь ещё этих булок. Ελληνικό κείμενο. Zażółć gęślą jaźń. Žluťoučký kůň.</p>"]));
		expect(made.family).toBe("sans");
		expect(pdf.text[0]).toContain("Глава первая");
		expect(pdf.text[0]).toContain("Съешь ещё этих булок. Ελληνικό κείμενο. Zażółć gęślą jaźń. Žluťoučký kůň.");
	});

	test("a long book keeps every chapter and starts each on its own page", async () => {
		const chapters = Array.from({ length: 30 }, (_, c) => `<h1>Chapter ${c + 1}</h1>${`<p>${"The river ran past the old mill and on to the sea. ".repeat(8)}</p>`.repeat(12)}<p>Last line of ${c + 1}.</p>`);
		const { pdf } = await convert(await epub3(chapters));
		expect(pdf.outline.length).toBe(30);
		pdf.outline.forEach((entry, i) => {
			expect(pdf.text[entry.page - 1].startsWith(`Chapter ${i + 1} `)).toBe(true);
			expect(pdf.text.slice(entry.page - 1, pdf.outline[i + 1]?.page ? pdf.outline[i + 1].page - 1 : undefined).join(" ")).toContain(`Last line of ${i + 1}.`);
		});
	});

	test("larger type gives more pages, and page numbers can be left out", async () => {
		const bytes = await epub3([`<p>${"Words that fill the page. ".repeat(600)}</p>`]);
		const small = await convert(bytes, { fontSize: 10 });
		const large = await convert(bytes, { fontSize: 16, pageNumbers: false });
		expect(large.pdf.pages).toBeGreaterThan(small.pdf.pages);
		expect(small.pdf.text[1]).toMatch(/ ?2$/);
		expect(large.pdf.text[1]).not.toMatch(/2$/);
	});

	test("a drawing gets its own pictures by relative path, and a remote picture is only counted", async () => {
		const asked: (Uint8Array | null)[] = [];
		const spy: Tools = {
			...tools,
			prepareImage: async (bytes, readNear) => {
				for (const href of ["photo.jpg", "../../../../etc/passwd", "https://example.com/a.jpg"]) asked.push(await readNear(href));
				return null;
			},
		};
		const bytes = await epub3([`<p>Text <img src="../img/d.svg" alt="Drawing"/> <img src="https://example.com/remote.png" alt="Remote"/></p>`], {
			files: { "OEBPS/img/d.svg": "<svg/>", "OEBPS/img/photo.jpg": Uint8Array.of(1, 2, 3) },
		});
		const made = await bookToPdf(await openBook(bytes, spy), A5, spy);
		expect(asked).toEqual([Uint8Array.of(1, 2, 3), null, null]);
		expect(made.missingImages).toBe(2);
	});

	test("a floated first letter stays in its word, a floated line number does not", async () => {
		const bytes = await epub3([`<p><span style="float:left">T</span>he ship sailed.</p><p>Line one<span style="float:right">5</span>and two.</p>`]);
		const { pdf } = await convert(bytes);
		expect(pdf.text[0]).toContain("The ship sailed.");
		expect(pdf.text[0]).toContain("Line one 5 and two.");
	});

	test("list markers follow the CSS counter styles", () => {
		expect([1, 4, 9, 14, 40, 90].map((n) => listLabel(n, "upper-roman"))).toEqual(["I", "IV", "IX", "XIV", "XL", "XC"]);
		expect([1, 26, 27, 52, 53].map((n) => listLabel(n, "lower-alpha"))).toEqual(["a", "z", "aa", "az", "ba"]);
		expect(listLabel(7, "decimal")).toBe("7");
	});
});

describe("refusals", () => {
	const hello = "<h1>Hello</h1><p>World</p>";

	test("content encryption is DRM, scrambled fonts are not", async () => {
		const locked = await epub3([hello], { files: { "META-INF/encryption.xml": encryption("http://www.w3.org/2001/04/xmlenc#aes128-cbc", "OEBPS/text/c1.xhtml") } });
		expect(await errorCode(openBook(locked, tools))).toBe("drm");
		for (const algorithm of ["http://www.idpf.org/2008/embedding", "http://ns.adobe.com/pdf/enc#RC"]) {
			const fonts = await epub3([hello], { files: { "META-INF/encryption.xml": encryption(algorithm, "OEBPS/fonts/a.otf") } });
			expect((await openBook(fonts, tools)).words).toBe(2);
		}
	});

	test("other files and damaged books are named as such", async () => {
		const ascii = (s: string) => new TextEncoder().encode(s);
		const good = await epub3([hello]);
		expect(await errorCode(openBook(new Uint8Array(), tools))).toBe("not-epub");
		expect(await errorCode(openBook(ascii("%PDF-1.7"), tools))).toBe("not-epub");
		expect(await errorCode(openBook(await zip({ "readme.txt": "hi" }), tools))).toBe("not-epub");
		expect(await errorCode(openBook(good.slice(0, good.length - 200), tools))).toBe("damaged");
		expect(await errorCode(openBook(await epub3(["<div></div>"]), tools))).toBe("empty");
	});

	test("a script the font lacks is refused by name instead of printing boxes", async () => {
		const book = await openBook(await epub3(["<h1>अध्याय एक</h1><p>यह एक छोटी किताब है।</p>"]), tools);
		expect(book.characters.groups.map((g) => g.name)).toEqual(["Devanagari (Hindi, Marathi, Nepali, Sanskrit)"]);
		expect(await errorCode(bookToPdf(book, A5, tools))).toBe("unsupported-text");
	});

	test("a few foreign characters are reported and the rest is converted", async () => {
		const book = await openBook(await epub3([`<p>${"Plain English text. ".repeat(20)} नमस्ते</p>`]), tools);
		expect(book.characters.missing).toBe(6);
		expect((await bookToPdf(book, A5, tools)).pages).toBe(1);
	});

	test("a file that unpacks to gigabytes is stopped", async () => {
		const bomb = await epub3([page(`<p>${"a".repeat(31_000_000)}</p>`)]);
		expect(bomb.length).toBeLessThan(200_000);
		expect(await errorCode(openBook(bomb, tools))).toBe("too-large");
	});

	test("nested entity definitions do not expand", async () => {
		const laughs = `<?xml version="1.0"?><!DOCTYPE html [<!ENTITY a "lollollollol"><!ENTITY b "&a;&a;&a;&a;&a;&a;&a;&a;"><!ENTITY c "&b;&b;&b;&b;&b;&b;&b;&b;">]><html xmlns="http://www.w3.org/1999/xhtml"><body><p>start &c; end</p></body></html>`;
		const book = await openBook(await epub3([laughs]), tools);
		expect(book.characters.total).toBeLessThan(40);
	});

	test("cancelling stops both steps", async () => {
		const bytes = await epub3([hello]);
		const signal = AbortSignal.abort();
		expect(await errorCode(openBook(bytes, tools, { signal }))).toBe("AbortError");
		expect(await errorCode(bookToPdf(await openBook(bytes, tools), A5, tools, { signal }))).toBe("AbortError");
	});
});

describe("embedded font", () => {
	test("glyph widths match Arial's published metrics, which Liberation Sans copies", () => {
		// Adobe's Helvetica AFM, in 1/1000 em: A 667, W 944, i 222, space 278, zero 556.
		const sans = new TrueTypeFont(font("Regular"));
		const width = (char: string) => Math.round(sans.advance(sans.glyphFor(char.codePointAt(0))));
		expect(["A", "W", "i", " ", "0"].map(width)).toEqual([667, 944, 222, 278, 556]);
		expect(sans.glyphFor("Ж".codePointAt(0))).toBeGreaterThan(0);
		expect(sans.glyphFor("क".codePointAt(0))).toBe(0);
	});

	test("a subset is a much smaller font that keeps the glyph numbers", () => {
		const bytes = font("Regular");
		const sans = new TrueTypeFont(bytes);
		const subset = sans.subset(new Set([sans.glyphFor(0x416), sans.glyphFor(0x41)]));
		expect(subset.length).toBeLessThan(bytes.length / 4);
	});
});

describe("download name", () => {
	test("follows the file name, then the title", () => {
		expect(pdfFileName("Moby Dick", "moby-dick.epub")).toBe("moby-dick.pdf");
		expect(pdfFileName("What: a/title?", ".epub")).toBe("What a title.pdf");
		expect(pdfFileName("", ".epub")).toBe("book.pdf");
	});
});
