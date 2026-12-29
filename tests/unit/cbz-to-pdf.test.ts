import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { zipSync } from "fflate";
import { PDFDocument } from "pdf-lib";
import { pdf as engine } from "@/lib/engines/pdf.js";
import { encodePng } from "@/lib/image/ico";

// The reader opens every page once to be sure the browser can show it; here the size in the PNG header is enough.
const globals = globalThis as unknown as Record<string, unknown>;
const saved = globals.createImageBitmap;
beforeAll(() => {
	globals.createImageBitmap = async (file: Blob) => {
		const view = new DataView(await file.arrayBuffer());
		return { width: view.getUint32(16), height: view.getUint32(20), close() {} };
	};
});
afterAll(() => {
	globals.createImageBitmap = saved;
});

const png = (width: number, height: number) => encodePng(new Uint8Array(width * height * 4).fill(255), width, height);
const book = new File([zipSync({ "page10.png": png(30, 20), "page2.png": png(20, 30) })], "story.cbz");
const convert = async (paper: string) => {
	const [order, file] = (await (engine as unknown as Record<string, { run: (values: unknown) => Promise<{ name: string; text: string; blob: Blob }[]> }>)["cbz-to-pdf"].run({ files: [book], paper }))!;
	const pages = (await PDFDocument.load(await file.blob.arrayBuffer())).getPages();
	return { order: order.text, name: file.name, sizes: pages.map((page) => [Math.round(page.getWidth()), Math.round(page.getHeight())]) };
};

describe("cbz-to-pdf", () => {
	test("puts the pages in counting order, each at its own size", async () => {
		expect(await convert("Fit images")).toEqual({ order: "1. page2.png\n2. page10.png", name: "story.pdf", sizes: [[20, 30], [30, 20]] });
	});
	test("turns the paper to match a wide page", async () => {
		expect((await convert("A4")).sizes).toEqual([[595, 842], [842, 595]]);
	});
});
