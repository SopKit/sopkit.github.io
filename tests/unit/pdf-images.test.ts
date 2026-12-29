import { describe, expect, test } from "bun:test";
import { PDFDocument, PDFName } from "pdf-lib";
import { originalJpeg, pictureList } from "@/lib/pdf/embedded-images";

// Only the first two bytes matter here: a JPEG starts with FF D8.
const jpegBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);

async function stored(extra: Record<string, unknown>) {
	const pdf = await PDFDocument.create();
	const ref = pdf.context.register(pdf.context.stream(jpegBytes, { Type: "XObject", Subtype: "Image", Width: 8, Height: 8, Filter: "DCTDecode", ColorSpace: "DeviceRGB", ...extra } as never));
	return { pdf, ref: `${ref.objectNumber}R` };
}

describe("original JPEG files", () => {
	test("a plain RGB or gray JPEG comes out byte for byte", async () => {
		const rgb = await stored({});
		expect(originalJpeg(rgb.pdf, rgb.ref)).toEqual(jpegBytes);
		const gray = await stored({ ColorSpace: "DeviceGray", Filter: ["DCTDecode"] });
		expect(originalJpeg(gray.pdf, gray.ref)).toEqual(jpegBytes);
	});
	test("CMYK, masked and doubly packed pictures are converted instead", async () => {
		for (const extra of [{ ColorSpace: "DeviceCMYK" }, { Mask: [0, 0, 0, 0, 0, 0] }, { Filter: ["FlateDecode", "DCTDecode"] }, { Decode: [1, 0, 1, 0, 1, 0] }]) {
			const { pdf, ref } = await stored(extra);
			expect(originalJpeg(pdf, ref)).toBeNull();
		}
	});
	test("an ICC profile counts by its number of channels", async () => {
		const { pdf, ref } = await stored({});
		const profile = (n: number) => pdf.context.register(pdf.context.stream("profile", { N: n }));
		const image = pdf.context.enumerateIndirectObjects().find(([key]) => `${key.objectNumber}R` === ref)?.[1] as unknown as { dict: { set: (k: PDFName, v: unknown) => void } };
		image.dict.set(PDFName.of("ColorSpace"), pdf.context.obj(["ICCBased", profile(3)]));
		expect(originalJpeg(pdf, ref)).not.toBeNull();
		image.dict.set(PDFName.of("ColorSpace"), pdf.context.obj(["ICCBased", profile(4)]));
		expect(originalJpeg(pdf, ref)).toBeNull();
	});
	test("an unknown object is not a picture", async () => {
		const { pdf } = await stored({});
		expect(originalJpeg(pdf, "999R")).toBeNull();
		expect(originalJpeg(pdf, "img_p0_1")).toBeNull();
	});
});

test("the list names page, size and file", () => {
	const text = pictureList([
		{ name: "a.jpg", page: 1, width: 800, height: 600, original: true },
		{ name: "b.png", page: 2, width: 300, height: 200, original: false },
	]);
	expect(text).toBe("2 pictures: 1 original JPEG file, 1 saved as PNG\nPage 1: 800 × 600 px, a.jpg\nPage 2: 300 × 200 px, b.png");
});
