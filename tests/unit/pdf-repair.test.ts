import { beforeAll, describe, expect, test } from "bun:test";
import { PDFDocument, PDFName, PDFRef, StandardFonts } from "pdf-lib";
import { findDamage, repairPdf } from "@/lib/pdf/repair";
import { storedText } from "./pdf-fixtures";

// Not TextDecoder: its "latin1" is windows-1252, which changes bytes.
const read = (bytes: Uint8Array) => Buffer.from(bytes).toString("latin1");
const write = (text: string) => Uint8Array.from(text, (char) => char.charCodeAt(0));
const LABELS = ["First sheet", "Second sheet", "Third sheet", "Fourth sheet"];
/** Four pages, with the objects in the order most programs write them. */
let plain = "";
/** The same with the page objects packed into a compressed block near the end. */
let packed = "";

beforeAll(async () => {
	const pdf = await PDFDocument.create();
	const font = await pdf.embedFont(StandardFonts.Helvetica);
	for (const label of LABELS) pdf.addPage([400, 500]).drawText(label, { x: 40, y: 400, size: 20, font });
	plain = read(await pdf.save({ useObjectStreams: false }));
	packed = read(await pdf.save());
});

const mend = async (text: string) => {
	const result = await repairPdf(write(text), "sample.pdf");
	const pdf = await PDFDocument.load(result.bytes);
	const stored = await storedText(result.bytes);
	return { ...result, count: pdf.getPageCount(), labels: LABELS.filter((label) => stored.includes(label)) };
};

describe("damage that can be repaired completely", () => {
	const cases: [string, (text: string) => string, RegExp][] = [
		["a pointer to the wrong place", (text) => text.replace(/startxref\s+\d+/, "startxref\n999999"), /pointer to the object table leads to the wrong place/],
		["an object table that is shifted", (text) => text.replace(/\n(\d{10}) 00000 n/g, (_, at) => `\n${String(Number(at) + 9).padStart(10, "0")} 00000 n`), /entries in the object table point to the wrong place/],
		["a missing trailer", (text) => text.replace(/trailer[\s\S]*?startxref/, "startxref"), /trailer/],
		["a missing first line", (text) => text.replace(/^%PDF-1\.7/, "        "), /first line/],
		["a mail header in front", (text) => `Content-Type: application\/pdf\r\n\r\n${text}`, /33 bytes of other data/],
		["a cut-off table", (text) => text.slice(0, text.lastIndexOf("xref\n0")), /end of the file is missing/],
		["wrong stream lengths", (text) => text.replace(/\/Length (\d+)/g, (_, digits) => `/Length ${"9".repeat(digits.length)}`), /^$/],
		["an empty page list", (text) => text.replace(/\/Kids \[[^\]]*\]/, "/Kids []"), /collected one by one/],
	];
	for (const [name, damage, message] of cases) {
		test(name, async () => {
			const result = await mend(damage(plain));
			expect(result.count).toBe(4);
			expect(result.labels).toEqual(LABELS);
			expect(result.damagedPages).toEqual([]);
			expect(result.found.join(" ")).toMatch(message);
		});
	}

	test("a cut-off end in a file with packed objects", async () => {
		const result = await mend(packed.slice(0, packed.lastIndexOf("startxref") - 10));
		expect(result.count).toBe(4);
		expect(result.labels).toEqual(LABELS);
	});
});

describe("damage that cannot be undone is reported", () => {
	test("pages whose list of fonts and pictures is gone are named", async () => {
		// Many programs write one list for all pages near the end, so a cut takes it away while the pages survive.
		const pdf = await PDFDocument.load(write(plain));
		for (const page of pdf.getPages().slice(1)) page.node.set(PDFName.of("Resources"), PDFRef.of(900));
		const result = await repairPdf(await pdf.save({ useObjectStreams: false }), "sample.pdf");
		expect(result.damagedPages).toEqual([2, 3, 4]);
		// Other programs must not trip over a link that leads nowhere.
		expect(read(result.bytes)).not.toContain("900 0 R");
	});

	test("pages behind the cut are counted as lost", async () => {
		// Keep the page list and everything up to the third page object.
		const third = [...plain.matchAll(/\/Type \/Page\n/g)][2].index;
		const result = await mend(plain.slice(0, plain.lastIndexOf(" 0 obj", third) - 3));
		expect(result.count).toBe(2);
		expect(result.lostPages).toBe(2);
		expect(result.labels).toEqual(LABELS.slice(0, 2));
	});

	test("a page with broken drawing commands is named", async () => {
		const at = plain.indexOf("stream\n") + 7;
		const result = await mend(plain.slice(0, at + 8) + "\0".repeat(20) + plain.slice(at + 28));
		expect(result.count).toBe(4);
		expect(result.damagedPages).toHaveLength(1);
	});

	const refused: [string, string, RegExp][] = [
		["an empty file", "", /0 bytes/],
		["a file of zeros", "\0".repeat(5000), /only zeros/],
		["a web page", "<!DOCTYPE html><title>Sign in</title>", /web page/],
		["a picture", "\u0089PNG\r\n and more", /different kind of file/],
	];
	for (const [name, text, message] of refused) {
		test(name, () => expect(repairPdf(write(text), "x.pdf")).rejects.toThrow(message));
	}

	test("only the first part of a packed file", () => expect(repairPdf(write(packed.slice(0, 700)), "x.pdf")).rejects.toThrow(/No page could be found/));
});

test("a healthy file has no findings and keeps its text", async () => {
	expect(findDamage(plain)).toEqual([]);
	expect(findDamage(packed)).toEqual([]);
	const result = await mend(plain);
	expect([result.found, result.count, result.lostPages]).toEqual([[], 4, 0]);
});
