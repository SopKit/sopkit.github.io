import { describe, expect, test } from "bun:test";
import {
	CONVERT_PRESETS,
	countGifFrames,
	describeChange,
	identify,
	insertExif,
	isCutShort,
	isLosslessWebp,
	outputSize,
	parsePages,
	parseSide,
	presetFor,
	readExif,
	repairSvgSource,
	resultName,
	svgSize,
} from "../../src/lib/image/convert-formats";

const text = (value: string) => Uint8Array.from(value, (char) => char.charCodeAt(0));
const join = (...parts: (Uint8Array | number[])[]) => Uint8Array.from(parts.flatMap((part) => [...part]));
const u32 = (value: number) => [(value >>> 24) & 255, (value >>> 16) & 255, (value >>> 8) & 255, value & 255];
const u16 = (value: number) => [(value >> 8) & 255, value & 255];
const box = (type: string, ...parts: (Uint8Array | number[])[]) => {
	const body = join(...parts);
	return join(u32(body.length + 8), text(type), body);
};

describe("file type from the bytes, not the name", () => {
	const cases: [string, Uint8Array, string][] = [
		["JPEG", join([0xff, 0xd8, 0xff, 0xe0], text("....JFIF")), "jpeg"],
		["PNG", join([0x89], text("PNG\r\n\x1a\n")), "png"],
		["WebP", text("RIFF\x10\0\0\0WEBPVP8 "), "webp"],
		["BMP", join(text("BM"), new Uint8Array(40)), "bmp"],
		["TIFF, Intel order", text("II*\0\x08\0\0\0"), "tiff"],
		["TIFF, Motorola order", text("MM\0*\0\0\0\x08"), "tiff"],
		["HEIC", box("ftyp", text("heic"), u32(0), text("mif1heic")), "heic"],
		["HEIC with the general brand", box("ftyp", text("mif1"), u32(0), text("mif1heic")), "heic"],
		["AVIF", box("ftyp", text("avif"), u32(0), text("mif1avifmiaf")), "avif"],
		["AVIF with the general brand", box("ftyp", text("mif1"), u32(0), text("mif1avif")), "avif"],
		["ICO", join([0, 0, 1, 0, 1, 0], new Uint8Array(30)), "ico"],
		["SVG", text('<?xml version="1.0"?>\n<!-- a -->\n<svg xmlns="http://www.w3.org/2000/svg"/>'), "svg"],
	];
	for (const [name, bytes, kind] of cases) {
		test(name, () => expect(identify(bytes, "photo.png").kind).toBe(kind as never));
	}

	test("says what a rejected file is", () => {
		expect(identify(new Uint8Array(0)).problem).toContain("empty");
		expect(identify(text("%PDF-1.7")).problem).toContain("PDF");
		expect(identify(box("ftyp", text("isom"), u32(0), text("isommp42"))).problem).toContain("video");
		expect(identify(text("<!DOCTYPE html><html><svg></svg></html>"), "photo.jpg").problem).toContain("web page");
		expect(identify(text("PK\x03\x04")).problem).toContain("ZIP");
		expect(identify(text("II+\0")).problem).toContain("BigTIFF");
		expect(identify(text("hello")).kind).toBeNull();
	});

	test("knows animated files", () => {
		// VP8X flags: bit 1 is animation, bit 4 is alpha.
		const webp = (flags: number) => join(text("RIFF\0\0\0\0WEBPVP8X\x0a\0\0\0"), [flags, 0, 0, 0]);
		expect(identify(webp(0x12)).animated).toBe(true);
		expect(identify(webp(0x10)).animated).toBe(false);
		expect(identify(box("ftyp", text("avis"), u32(0), text("avif"))).animated).toBe(true);
		const png = (type: string) => join([0x89], text("PNG\r\n\x1a\n"), u32(0), text("IHDR"), u32(0), u32(0), text(type), u32(0));
		expect(identify(png("acTL")).animated).toBe(true);
		expect(identify(png("IDAT")).animated).toBe(false);
	});
});

test("GIF frames are counted by walking the blocks", () => {
	const header = join(text("GIF89a"), [1, 0, 1, 0, 0x80, 0, 0], [0, 0, 0, 255, 255, 255]);
	const control = [0x21, 0xf9, 4, 1, 10, 0, 0, 0];
	const frame = [0x2c, 0, 0, 0, 0, 1, 0, 1, 0, 0, 2, 2, 0x44, 1, 0];
	expect(countGifFrames(join(header, frame, [0x3b]))).toBe(1);
	expect(countGifFrames(join(header, control, frame, control, frame, control, frame, [0x3b]))).toBe(3);
	expect(countGifFrames(join(header, control, frame.slice(0, 5)))).toBe(1);
});

test("lossless WebP is told apart from lossy", () => {
	expect(isLosslessWebp(text("RIFF\0\0\0\0WEBPVP8L\x04\0\0\0abcd"))).toBe(true);
	expect(isLosslessWebp(text("RIFF\0\0\0\0WEBPVP8 \x04\0\0\0abcd"))).toBe(false);
	expect(isLosslessWebp(text("RIFF\0\0\0\0WEBPVP8X\x03\0\0\0abc\0VP8L\x04\0\0\0abcd"))).toBe(true);
});

describe("output size", () => {
	const photo = { width: 4000, height: 3000 };
	test("scales", () => {
		expect(outputSize(photo, { mode: "scale", factor: 1 })).toEqual(photo);
		expect(outputSize({ width: 24, height: 24 }, { mode: "scale", factor: 8 })).toEqual({ width: 192, height: 192 });
	});
	test("one side keeps the proportions", () => {
		expect(outputSize(photo, { mode: "box", width: 1200, height: null })).toEqual({ width: 1200, height: 900 });
		expect(outputSize({ width: 120, height: 80 }, { mode: "box", width: 1200, height: null })).toEqual({ width: 1200, height: 800 });
		expect(outputSize(photo, { mode: "box", width: null, height: 600 })).toEqual({ width: 800, height: 600 });
	});
	test("both sides mean fit inside", () => {
		expect(outputSize(photo, { mode: "box", width: 1000, height: 1000 })).toEqual({ width: 1000, height: 750 });
	});
	test("nothing set means the original size, and thin pictures keep one pixel", () => {
		expect(outputSize(photo, { mode: "box", width: null, height: null })).toEqual(photo);
		expect(outputSize({ width: 5000, height: 2 }, { mode: "scale", factor: 0.1 })).toEqual({ width: 500, height: 1 });
	});
	test("refuses sizes no browser can draw", () => {
		expect(() => outputSize(photo, { mode: "scale", factor: 8 })).toThrow("32,000 × 24,000");
	});
	test("reads the width and height boxes", () => {
		expect(parseSide(" 800 ")).toBe(800);
		expect(parseSide("")).toBeNull();
		for (const wrong of ["0", "-5", "12.5", "abc", "20000"]) expect(parseSide(wrong)).toBe("invalid");
	});
});

test("page lists", () => {
	expect(parsePages("", 3)).toEqual([1, 2, 3]);
	expect(parsePages("All", 2)).toEqual([1, 2]);
	expect(parsePages("1, 3-5", 10)).toEqual([1, 3, 4, 5]);
	expect(parsePages("4-9", 5)).toEqual([4, 5]);
	expect(parsePages("2,2,1", 5)).toEqual([2, 1]);
	for (const wrong of ["0", "5-2", "one", "1;2", "7"]) expect(parsePages(wrong, 5)).toBeNull();
});

test("result names never repeat and never equal the original", () => {
	const taken = new Set<string>();
	const next = (name: string, part = "") => {
		const result = resultName(name, "jpeg", taken, part);
		taken.add(result.toLowerCase());
		return result;
	};
	expect(next("logo.png")).toBe("logo.jpg");
	expect(next("logo.webp")).toBe("logo (2).jpg");
	expect(next("photo.jpg")).toBe("photo-converted.jpg");
	expect(next("scan.jfif")).toBe("scan.jpg");
	expect(next("fax.tif", "-page-2")).toBe("fax-page-2.jpg");
	expect(next("a.b.png")).toBe("a.b.jpg");
});

test("size changes in words", () => {
	expect(describeChange(1000, 380)).toBe("62% smaller");
	expect(describeChange(1000, 1000)).toBe("same size");
	expect(describeChange(1000, 1300)).toBe("30% larger");
	expect(describeChange(1000, 3400)).toBe("3.4 times larger");
	expect(describeChange(1000, 998)).toBe("about the same size");
});

describe("SVG size", () => {
	test("CSS units: 1 inch is 96 px, 25.4 mm or 72 pt", () => {
		expect(svgSize("1in", "25.4mm", null)).toEqual({ width: 96, height: 96, stated: true });
		expect(svgSize("72pt", "6pc", null)).toEqual({ width: 96, height: 96, stated: true });
	});
	test("missing or percent sides come from the viewBox", () => {
		expect(svgSize(null, null, "0 0 24 24")).toEqual({ width: 24, height: 24, stated: true });
		expect(svgSize("100%", "100%", "0 0 400 100")).toEqual({ width: 400, height: 100, stated: true });
		expect(svgSize("200", null, "0,0,400,100")).toEqual({ width: 200, height: 50, stated: true });
	});
	test("neither gives the browsers' 300 × 150", () => {
		expect(svgSize(null, null, null)).toEqual({ width: 300, height: 150, stated: false });
	});
	test("missing namespaces are added once", () => {
		expect(repairSvgSource('<svg width="1"><path/></svg>')).toBe('<svg xmlns="http://www.w3.org/2000/svg" width="1"><path/></svg>');
		const whole = '<svg xmlns="http://www.w3.org/2000/svg"/>';
		expect(repairSvgSource(whole)).toBe(whole);
		expect(repairSvgSource('<svg xmlns="http://www.w3.org/2000/svg"><use xlink:href="#a"/></svg>')).toContain('xmlns:xlink="http://www.w3.org/1999/xlink"');
	});
});

describe("EXIF", () => {
	// Big-endian TIFF with one directory: orientation 6 and an empty next pointer.
	const tiff = join(text("MM\0*"), u32(8), u16(1), u16(0x0112), u16(3), u32(1), u16(6), u16(0), u32(0));
	const jpeg = join([0xff, 0xd8, 0xff, 0xe1], u16(tiff.length + 8), text("Exif\0\0"), tiff, [0xff, 0xda, 0, 2, 1, 2, 0xff, 0xd9]);
	const plain = Uint8Array.from([0xff, 0xd8, 0xff, 0xda, 0, 2, 9, 9, 0xff, 0xd9]);

	test("moves from one JPG to another, with the orientation set to upright", () => {
		const exif = readExif(jpeg, "jpeg");
		expect(exif).toEqual(tiff);
		const result = insertExif(plain, exif as Uint8Array);
		const copied = readExif(result, "jpeg") as Uint8Array;
		expect(copied[19]).toBe(1);
		expect(copied.length).toBe(tiff.length);
		expect([...result.slice(-8)]).toEqual([...plain.slice(-8)]);
	});

	test("is found in a HEIC file through its item tables", () => {
		const item = join(u32(6), text("Exif\0\0"), tiff);
		const ftyp = box("ftyp", text("heic"), u32(0), text("mif1heic"));
		const build = (offset: number) => {
			const infe = box("infe", [2, 0, 0, 0], u16(7), u16(0), text("Exif"), [0]);
			const iinf = box("iinf", [0, 0, 0, 0], u16(1), infe);
			const iloc = box("iloc", [1, 0, 0, 0], [0x44, 0x00], u16(1), u16(7), u16(0), u16(0), u16(1), u32(offset), u32(item.length));
			return box("meta", [0, 0, 0, 0], iinf, iloc);
		};
		const offset = ftyp.length + build(0).length + 8;
		const file = join(ftyp, build(offset), box("mdat", item));
		expect(readExif(file, "heic")).toEqual(tiff);
		expect(isCutShort(file)).toBe(false);
		expect(isCutShort(file.slice(0, -5))).toBe(true);
	});

	test("a file without EXIF gives null, and an oversized block is left out", () => {
		expect(readExif(plain, "jpeg")).toBeNull();
		expect(insertExif(plain, new Uint8Array(70_000))).toBe(plain);
	});
});

test("every page starts with its own pair of formats", () => {
	expect(presetFor("webp-to-png-converter", undefined)).toBe(CONVERT_PRESETS["webp-to-png-converter"]);
	expect(presetFor(undefined, "jpg").to).toBe("jpeg");
	expect(presetFor(undefined, "webp").to).toBe("webp");
	for (const preset of Object.values(CONVERT_PRESETS)) expect(preset.from as string | null).not.toBe(preset.to);
});
