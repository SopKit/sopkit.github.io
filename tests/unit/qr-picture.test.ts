import { describe, expect, test } from "bun:test";
import { unzlibSync } from "fflate";
import QRCode from "qrcode";
import { calculators } from "@/lib/engines/calculators.js";
import { drawnText } from "@/lib/utilities/qr-make";
import { qrPixels, qrPng } from "@/lib/utilities/qr-picture";

const DARK: [number, number, number] = [16, 32, 48];
const LIGHT: [number, number, number] = [250, 240, 230];
const code = QRCode.create("https://sopkit.space/", { errorCorrectionLevel: "M" }).modules;

/** Reads a PNG with one bit per pixel back into rows of 0 and 1. */
function readPng(png: Uint8Array) {
	const view = new DataView(png.buffer, png.byteOffset);
	const chunks = new Map<string, Uint8Array>();
	for (let at = 8; at < png.length; at += view.getUint32(at) + 12) chunks.set(String.fromCharCode(...png.subarray(at + 4, at + 8)), png.subarray(at + 8, at + 8 + view.getUint32(at)));
	const [width, height] = [view.getUint32(16), view.getUint32(20)];
	const rows = unzlibSync(chunks.get("IDAT")!);
	const stride = Math.ceil(width / 8) + 1;
	return { width, height, palette: [...chunks.get("PLTE")!], bit: (x: number, y: number) => (rows[y * stride + 1 + (x >> 3)] >> (7 - (x & 7))) & 1 };
}

describe("QR picture without a canvas", () => {
	test("has the asked width, and 4 pixels per square when that is too small", () => {
		expect(qrPixels(code, 512, 4, DARK, LIGHT).width).toBe(512);
		expect(qrPixels(code, 20, 4, DARK, LIGHT).width).toBe((code.size + 8) * 4);
	});

	test("the PNG and the pixels show the same squares as the code itself", () => {
		for (const width of [100, 333, 512]) {
			const pixels = qrPixels(code, width, 4, DARK, LIGHT);
			const png = readPng(qrPng(code, width, 4, DARK, LIGHT));
			expect([png.width, png.height, png.palette]).toEqual([width, width, [...LIGHT, ...DARK]]);
			const scale = width / (code.size + 8);
			for (let row = -4; row < code.size + 4; row++) {
				for (let column = -4; column < code.size + 4; column++) {
					const [x, y] = [Math.floor((column + 4.5) * scale), Math.floor((row + 4.5) * scale)];
					const inside = row >= 0 && column >= 0 && row < code.size && column < code.size;
					const dark = inside && code.get(row, column) ? 1 : 0;
					expect(png.bit(x, y)).toBe(dark);
					expect([...pixels.data.subarray((y * width + x) * 4, (y * width + x) * 4 + 4)]).toEqual([...(dark ? DARK : LIGHT), 255]);
				}
			}
		}
	});

	test("the Wi-Fi maker gives a PNG and reads it back", async () => {
		const start = Object.fromEntries(calculators["wifi-qr"].fields.map((field: { name: string; default: unknown }) => [field.name, field.default]));
		const [file, report] = (await calculators["wifi-qr"].run(start)) as { name: string; blob?: Blob; text?: string }[];
		expect(file.name).toBe("qr-code.png");
		expect(file.blob?.type).toBe("image/png");
		expect(report.text).toStartWith("Read back: yes.");
		expect(await drawnText(qrPixels(code, 64, 4, DARK, LIGHT))).toBe("https://sopkit.space/");
		const [, faint] = (await calculators["wifi-qr"].run({ ...start, dark: "#ffffff", light: "#ffffff" })) as { text: string }[];
		expect(faint.text).toStartWith("Read back: NO.");
	});
});
