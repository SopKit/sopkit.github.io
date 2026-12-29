import { describe, expect, test } from "bun:test";
import { PDFDict, PDFDocument, PDFName, PDFRawStream } from "pdf-lib";
import {
	buildPhotoPdf,
	bytesPerPixelAt,
	compareNames,
	describeUnknownFile,
	estimateJpegBytes,
	formatBytes,
	moveItem,
	photoMatrix,
	placePhoto,
	readHeifInfo,
	scaledSize,
	sniffPhoto,
	uniquePdfNames,
	type PageLayout,
	type Rotation,
} from "../../src/lib/pdf/heic-to-pdf";

const latin = (text: string) => Uint8Array.from(text, (c) => c.charCodeAt(0));

/** One ISO base media box: 32-bit size, four-letter type, then the body. */
function box(type: string, ...parts: Uint8Array[]): Uint8Array {
	const size = 8 + parts.reduce((sum, p) => sum + p.length, 0);
	const out = new Uint8Array(size);
	new DataView(out.buffer).setUint32(0, size);
	out.set(latin(type), 4);
	let at = 8;
	for (const part of parts) {
		out.set(part, at);
		at += part.length;
	}
	return out;
}

function numbers(...values: number[]): Uint8Array {
	const out = new Uint8Array(values.length * 4);
	values.forEach((v, i) => new DataView(out.buffer).setUint32(i * 4, v));
	return out;
}

const ftyp = (major: string, ...compatible: string[]) => box("ftyp", latin(major), numbers(0), latin(compatible.join("")));

describe("file type", () => {
	test("goes by the first bytes", () => {
		expect(sniffPhoto(ftyp("heic", "mif1", "heic"))).toBe("heif");
		expect(sniffPhoto(ftyp("mif1", "heic"))).toBe("heif");
		// Some cameras write another major brand and list heic as compatible.
		expect(sniffPhoto(ftyp("abcd", "mif1", "heic"))).toBe("heif");
		expect(sniffPhoto(Uint8Array.of(0xff, 0xd8, 0xff, 0xe0))).toBe("jpeg");
		expect(sniffPhoto(Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))).toBe("png");
		expect(sniffPhoto(latin("plain text, not a photo"))).toBe("unknown");
		expect(sniffPhoto(new Uint8Array())).toBe("unknown");
	});

	test("says what a rejected file is", () => {
		expect(describeUnknownFile(new Uint8Array(), "a.heic")).toContain("empty");
		expect(describeUnknownFile(latin("%PDF-1.7"), "a.heic")).toContain("already a PDF");
		expect(describeUnknownFile(ftyp("avif", "mif1"), "a.heic")).toContain("AVIF");
		expect(describeUnknownFile(ftyp("qt  "), "IMG_1.MOV")).toContain("video");
	});
});

describe("HEIF header", () => {
	const ispe = (w: number, h: number) => box("ispe", numbers(0, w, h));
	const file = (...properties: Uint8Array[]) => {
		const meta = box("meta", numbers(0), box("iprp", box("ipco", ...properties)));
		const head = ftyp("heic", "mif1");
		const out = new Uint8Array(head.length + meta.length);
		out.set(head);
		out.set(meta, head.length);
		return out;
	};

	test("finds the largest declared size among tiles and thumbnails", () => {
		expect(readHeifInfo(file(ispe(512, 512), ispe(4032, 3024), ispe(320, 240)))).toEqual({ width: 4032, height: 3024, displayP3: false });
	});

	test("recognises Display P3 from an nclx code or an ICC profile name", () => {
		// ISO/IEC 23091-2: colour primaries 12 is SMPTE EG 432-1, the P3 primaries; 1 is BT.709.
		expect(readHeifInfo(file(box("colr", latin("nclx"), Uint8Array.of(0, 12, 0, 13, 0, 6, 0x80)))).displayP3).toBe(true);
		expect(readHeifInfo(file(box("colr", latin("nclx"), Uint8Array.of(0, 1, 0, 13, 0, 6, 0x80)))).displayP3).toBe(false);
		const utf16 = latin([..."Display P3"].map((c) => `\0${c}`).join(""));
		expect(readHeifInfo(file(box("colr", latin("prof"), utf16))).displayP3).toBe(true);
	});

	test("survives cut off and nonsense data", () => {
		const whole = file(ispe(4032, 3024));
		for (let end = 0; end < whole.length; end++) expect(readHeifInfo(whole.slice(0, end)).width).toBe(0);
		expect(readHeifInfo(new Uint8Array(200).fill(255))).toEqual({ width: 0, height: 0, displayP3: false });
	});
});

describe("page geometry", () => {
	const layout = (over: Partial<PageLayout>): PageLayout => ({ pageSize: "a4", orientation: "auto", marginMm: 0, ...over });

	test("a 3:4 portrait photo fills the width of A4", () => {
		// 595.28 wide, so 595.28 * 4 / 3 = 793.71 high, with (841.89 - 793.71) / 2 = 24.09 above and below.
		const p = placePhoto(3024, 4032, 0, layout({}));
		expect([p.pageWidth, p.pageHeight]).toEqual([595.28, 841.89]);
		expect(p.width).toBeCloseTo(595.28, 2);
		expect(p.height).toBeCloseTo(793.707, 2);
		expect(p.x).toBeCloseTo(0, 6);
		expect(p.y).toBeCloseTo(24.092, 2);
	});

	test("a landscape photo turns a Letter page and respects the margin", () => {
		// 10 mm = 28.346 pt. Free area 735.307 x 555.307; a 4:3 photo is limited by the width: 735.307 x 551.480.
		const p = placePhoto(4032, 3024, 0, layout({ pageSize: "letter", marginMm: 10 }));
		expect([p.pageWidth, p.pageHeight]).toEqual([792, 612]);
		expect(p.width).toBeCloseTo(735.307, 2);
		expect(p.height).toBeCloseTo(551.48, 2);
		expect(p.x).toBeCloseTo(28.346, 2);
		expect(p.y).toBeCloseTo(30.26, 2);
	});

	test("a turned photo is treated by the shape it shows", () => {
		const p = placePhoto(4032, 3024, 90, layout({}));
		expect(p.pageWidth).toBeLessThan(p.pageHeight);
		expect(p.width / p.height).toBeCloseTo(3 / 4, 6);
		expect(placePhoto(4032, 3024, 180, layout({})).pageWidth).toBe(841.89);
	});

	test("a fixed orientation wins over the photo", () => {
		expect(placePhoto(4032, 3024, 0, layout({ orientation: "portrait" })).pageWidth).toBe(595.28);
		expect(placePhoto(3024, 4032, 0, layout({ orientation: "landscape" })).pageWidth).toBe(841.89);
	});

	test("fit to photo gives a page with the photo's own shape", () => {
		const p = placePhoto(4032, 3024, 0, layout({ pageSize: "fit" }));
		expect(p.pageWidth).toBeCloseTo(841.89, 6);
		expect(p.pageHeight).toBeCloseTo(631.4175, 6);
		// 5 mm = 14.173 pt is added on every side.
		const framed = placePhoto(4032, 3024, 0, layout({ pageSize: "fit", marginMm: 5 }));
		expect(framed.pageWidth).toBeCloseTo(841.89 + 28.346, 2);
		expect(framed.x).toBeCloseTo(14.173, 2);
	});

	test("rotation carries the photo's top left corner clockwise around the box", () => {
		const placed = { pageWidth: 100, pageHeight: 100, x: 10, y: 20, width: 60, height: 40 };
		// The image's unit square has its top left at (0, 1) and top right at (1, 1).
		const at = (rotation: Rotation, u: number, v: number) => {
			const [a, b, c, d, e, f] = photoMatrix(placed, rotation);
			return [a * u + c * v + e, b * u + d * v + f];
		};
		const topLeft = [10, 60];
		const topRight = [70, 60];
		const bottomRight = [70, 20];
		const bottomLeft = [10, 20];
		expect([at(0, 0, 1), at(0, 1, 1)]).toEqual([topLeft, topRight]);
		expect([at(90, 0, 1), at(90, 1, 1)]).toEqual([topRight, bottomRight]);
		expect([at(180, 0, 1), at(180, 1, 1)]).toEqual([bottomRight, bottomLeft]);
		expect([at(270, 0, 1), at(270, 1, 1)]).toEqual([bottomLeft, topLeft]);
	});
});

describe("PDF file", () => {
	const jpegA = Uint8Array.of(0xff, 0xd8, 0xff, 1, 2, 3, 0x0a, 0xff, 0xd9);
	const jpegB = Uint8Array.of(0xff, 0xd8, 0xff, 9, 8, 0xff, 0xd9);
	const make = async () => {
		const blob = buildPhotoPdf(
			[
				{ jpeg: new Blob([jpegA]), width: 3024, height: 4032, rotation: 0 },
				{ jpeg: new Blob([jpegB]), width: 4032, height: 3024, rotation: 0 },
			],
			{ pageSize: "a4", orientation: "auto", marginMm: 0 },
			{ title: "Été 2025 (1)", created: new Date(Date.UTC(2025, 6, 4, 9, 5, 7)) },
		);
		expect(blob.type).toBe("application/pdf");
		return new Uint8Array(await blob.arrayBuffer());
	};

	test("opens in an independent PDF reader with the right pages, title and photo bytes", async () => {
		const pdf = await PDFDocument.load(await make(), { updateMetadata: false });
		expect(pdf.getPages().map((p) => [p.getWidth(), p.getHeight()])).toEqual([
			[595.28, 841.89],
			[841.89, 595.28],
		]);
		expect(pdf.getTitle()).toBe("Été 2025 (1)");
		expect(pdf.getCreationDate()?.toISOString()).toBe("2025-07-04T09:05:07.000Z");
		const images = pdf.getPages().map((page) => {
			const objects = page.node.Resources()?.lookup(PDFName.of("XObject"), PDFDict);
			return objects?.lookup(PDFName.of("Im0")) as PDFRawStream;
		});
		expect(images.map((i) => [...i.contents])).toEqual([[...jpegA], [...jpegB]]);
		expect(images[1].dict.get(PDFName.of("Width"))?.toString()).toBe("4032");
	});

	test("every cross-reference entry points at its object", async () => {
		const text = String.fromCharCode(...(await make()));
		const start = Number(/startxref\n(\d+)\n%%EOF/.exec(text)?.[1]);
		expect(text.slice(start, start + 4)).toBe("xref");
		const entries = text.slice(start).match(/^\d{10} 00000 n $/gm) ?? [];
		expect(entries.length).toBe(9);
		entries.forEach((entry, i) => expect(text.slice(Number(entry.slice(0, 10))).startsWith(`${i + 1} 0 obj\n`)).toBe(true));
	});

	test("refuses an empty list", () => {
		expect(() => buildPhotoPdf([], { pageSize: "a4", orientation: "auto", marginMm: 0 }, { title: "", created: new Date(0) })).toThrow();
	});
});

describe("size estimate", () => {
	const samples = [0.1, 0.15, 0.2, 0.3, 0.6];

	test("reads qualities between the samples off a straight line", () => {
		expect(bytesPerPixelAt(0.85, samples)).toBe(0.3);
		expect(bytesPerPixelAt(0.9, samples)).toBeCloseTo(0.45, 9);
		expect(bytesPerPixelAt(0.1, samples)).toBe(0.1);
		expect(bytesPerPixelAt(1, samples)).toBe(0.6);
	});

	test("limits the longest side and never enlarges", () => {
		expect(scaledSize(4032, 3024, 2000)).toEqual({ width: 2000, height: 1500 });
		expect(scaledSize(3024, 4032, 1200)).toEqual({ width: 900, height: 1200 });
		expect(scaledSize(800, 600, 2000)).toEqual({ width: 800, height: 600 });
		expect(scaledSize(4032, 3024, 0)).toEqual({ width: 4032, height: 3024 });
	});

	test("matches the measured size at full size and falls more slowly than the pixel count", () => {
		const pixels = 4000 * 3000;
		expect(estimateJpegBytes(4000, 3000, 0.85, 0, samples, pixels)).toBe(3_600_000);
		const half = estimateJpegBytes(4000, 3000, 0.85, 2000, samples, pixels);
		expect(half).toBeGreaterThan(900_000);
		expect(half).toBeLessThan(3_600_000);
	});
});

describe("names and order", () => {
	test("gives every photo its own safe PDF name", () => {
		expect(uniquePdfNames(["IMG_1.HEIC", "img_1.jpg", "a/b:c?.heif", ".heic"])).toEqual(["IMG_1.pdf", "img_1 (2).pdf", "b-c-.pdf", "photo.pdf"]);
	});

	test("sorts numbers the way people count", () => {
		expect(["IMG_10.HEIC", "IMG_9.HEIC", "img_1.heic"].sort(compareNames)).toEqual(["img_1.heic", "IMG_9.HEIC", "IMG_10.HEIC"]);
	});

	test("moves photos without losing any", () => {
		expect(moveItem(["a", "b", "c", "d"], 0, 2)).toEqual(["b", "c", "a", "d"]);
		expect(moveItem(["a", "b", "c"], 2, -5)).toEqual(["c", "a", "b"]);
		expect(moveItem(["a", "b"], 7, 0)).toEqual(["a", "b"]);
	});

	test("prints file sizes in decimal units", () => {
		expect([999, 45_400, 2_315_567, 123_400_000].map(formatBytes)).toEqual(["999 B", "45 KB", "2.3 MB", "123 MB"]);
	});
});
