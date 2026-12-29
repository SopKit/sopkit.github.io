import { describe, expect, it } from "bun:test";
import { deflateSync } from "node:zlib";
import { findMetadata, readOrientation, rotationOnlyTiff, sniffFormat, stripMetadata } from "../../src/lib/image/strip-metadata";

const text = (value: string) => Uint8Array.from(value, (char) => char.charCodeAt(0));
const join = (...parts: (Uint8Array | number[])[]) => Uint8Array.from(parts.flatMap((part) => [...part]));
const holds = (bytes: Uint8Array, value: string) => Buffer.from(bytes).includes(value, 0, "latin1");

/* ------------------------------- builders ------------------------------- */

/** Big-endian TIFF with a rotation tag, a GPS pointer and a readable secret behind it. */
const exif = (orientation: number) =>
	join(text("MM"), [0, 42, 0, 0, 0, 8, 0, 2], [0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, orientation, 0, 0], [0x88, 0x25, 0, 4, 0, 0, 0, 1, 0, 0, 0, 38], [0, 0, 0, 0], text("SECRET_GPS_48.8584N"));

const segment = (marker: number, data: Uint8Array) => join([0xff, marker, (data.length + 2) >> 8, (data.length + 2) & 255], data);
/** Not a drawable picture: the walker only needs the marker layout. The scan holds a stuffed FF 00 and a restart marker. */
const scan = join([0xff, 0xda, 0, 8, 1, 1, 0, 0, 0x3f, 0], [0x12, 0xff, 0x00, 0x34, 0xff, 0xd0, 0x56]);
const quantTable = segment(0xdb, new Uint8Array(65));
const jfif = segment(0xe0, join(text("JFIF\0"), [1, 1, 1, 0, 72, 0, 72, 0, 0]));
const icc = segment(0xe2, join(text("ICC_PROFILE\0"), [1, 1], text("profile")));
const jpeg = (orientation: number) =>
	join(
		[0xff, 0xd8],
		segment(0xe0, join(text("JFIF\0"), [1, 1, 1, 0, 72, 0, 72, 1, 1], text("TMB"))),
		segment(0xe1, join(text("Exif\0\0"), exif(orientation))),
		segment(0xe1, text("http://ns.adobe.com/xap/1.0/\0SECRET_XMP")),
		segment(0xe1, text("http://ns.adobe.com/xmp/extension/\0SECRET_LONG_XMP")),
		icc,
		segment(0xe2, text("MPF\0SECRET_INDEX")),
		segment(0xeb, text("JP SECRET_C2PA")),
		segment(0xed, text("Photoshop 3.0\0SECRET_IPTC")),
		segment(0xfe, text("SECRET_COMMENT")),
		quantTable,
		scan,
		segment(0xfe, text("SECRET_BETWEEN_SCANS")),
		scan,
		[0xff, 0xd9],
		text("SECRET_VIDEO_AFTER_THE_END"),
	);

const crcOf = (bytes: Uint8Array) => {
	let crc = 0xffffffff;
	for (const byte of bytes) {
		crc ^= byte;
		for (let bit = 0; bit < 8; bit++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
	}
	return (crc ^ 0xffffffff) >>> 0;
};
const chunk = (type: string, data: Uint8Array) => {
	const body = join(text(type), data);
	const crc = crcOf(body);
	return join([data.length >>> 24, (data.length >> 16) & 255, (data.length >> 8) & 255, data.length & 255], body, [crc >>> 24, (crc >> 16) & 255, (crc >> 8) & 255, crc & 255]);
};
const signature = join([0x89], text("PNG\r\n\x1a\n"));
const header = chunk("IHDR", Uint8Array.of(0, 0, 0, 1, 0, 0, 0, 1, 8, 2, 0, 0, 0));
const pixels = chunk("IDAT", new Uint8Array(deflateSync(Uint8Array.of(0, 9, 8, 7))));
const end = chunk("IEND", new Uint8Array());

const riff = (type: string, data: Uint8Array) => join(text(type), [data.length, 0, 0, 0], data, data.length % 2 ? [0] : []);
const webp = (...chunks: Uint8Array[]) => {
	const body = join(...chunks);
	return join(text("RIFF"), [(body.length + 4) & 255, (body.length + 4) >> 8, 0, 0], text("WEBP"), body);
};

/* --------------------------------- tests -------------------------------- */

describe("JPEG", () => {
	it("leaves only the picture, byte for byte, with the color profile", () => {
		const { bytes, removed, kept } = stripMetadata(jpeg(1));
		expect([...bytes]).toEqual([...join([0xff, 0xd8], jfif, icc, quantTable, scan, scan, [0xff, 0xd9])]);
		expect(holds(bytes, "SECRET")).toBe(false);
		expect(kept).toEqual(["Color profile"]);
		expect(removed.map((block) => block.label)).toEqual([
			"JFIF thumbnail",
			"EXIF",
			"XMP",
			"Extended XMP",
			"Index of extra pictures (MPF)",
			"Content credentials (C2PA)",
			"IPTC / Photoshop",
			"Comment",
			"Comment",
			"Data after the end of the picture (video or second picture)",
		]);
		expect(findMetadata(bytes)).toEqual([]);
	});

	it("can drop the color profile as well", () => {
		const { bytes, kept } = stripMetadata(jpeg(1), { removeColorProfile: true });
		expect(holds(bytes, "ICC_PROFILE")).toBe(false);
		expect(kept).toEqual([]);
	});

	it("writes a turned photo back with the rotation and no other tag", () => {
		const { bytes, orientation, kept } = stripMetadata(jpeg(6));
		expect(orientation).toBe(6);
		expect(kept).toContain("Rotation tag");
		expect(holds(bytes, "SECRET")).toBe(false);
		const at = Buffer.from(bytes).indexOf("Exif\0\0", 0, "latin1");
		expect([...bytes.subarray(at - 4, at + 32)]).toEqual([0xff, 0xe1, 0, 34, ...text("Exif\0\0"), ...rotationOnlyTiff(6)]);
		expect(findMetadata(bytes)).toEqual([]);
		expect([...stripMetadata(bytes).bytes]).toEqual([...bytes]);
	});

	it("keeps the Adobe marker, which CMYK pictures need", () => {
		const adobe = segment(0xee, join(text("Adobe"), [0, 100, 0, 0, 0, 0, 2]));
		const { bytes } = stripMetadata(join([0xff, 0xd8], adobe, quantTable, scan, [0xff, 0xd9]));
		expect(holds(bytes, "Adobe")).toBe(true);
	});

	it("refuses a file that is cut off before the picture", () => {
		expect(() => stripMetadata(jpeg(1).subarray(0, 40))).toThrow(/damaged or incomplete/);
	});
});

describe("PNG", () => {
	const extras = [
		chunk("eXIf", exif(1)),
		chunk("tEXt", text("Author\0SECRET_NAME")),
		chunk("iTXt", text("XML:com.adobe.xmp\0\0\0\0\0SECRET_XMP")),
		chunk("tIME", Uint8Array.of(7, 232, 5, 17, 8, 31, 22)),
		chunk("caBX", text("SECRET_C2PA")),
		chunk("prVt", text("SECRET_PRIVATE")),
	];

	it("keeps what the picture needs and nothing else", () => {
		const { bytes, removed } = stripMetadata(join(signature, header, ...extras, pixels, end, text("SECRET_TAIL")));
		expect([...bytes]).toEqual([...join(signature, header, pixels, end)]);
		expect(removed.map((block) => block.label)).toEqual([
			"EXIF", "Text “Author”", "XMP", "Time of last change", "Content credentials (C2PA)", "Private chunk prVt", "Data after the end of the picture",
		]);
	});

	it("writes the rotation back with a correct checksum", () => {
		const { bytes } = stripMetadata(join(signature, header, chunk("eXIf", exif(8)), pixels, end));
		expect([...bytes]).toEqual([...join(signature, header, chunk("eXIf", rotationOnlyTiff(8)), pixels, end)]);
	});

	it("refuses a file without an end", () => {
		expect(() => stripMetadata(join(signature, header, pixels))).toThrow(/damaged or incomplete/);
	});
});

describe("WebP", () => {
	it("removes EXIF and XMP, clears their flags and corrects the size", () => {
		const extended = (flags: number) => riff("VP8X", Uint8Array.of(flags, 0, 0, 0, 0, 0, 0, 0, 0, 0));
		const image = riff("VP8L", Uint8Array.of(0x2f, 1, 2));
		const source = webp(extended(0x2c), riff("ICCP", text("prof")), image, riff("EXIF", exif(1)), riff("XMP ", text("SECRET")));
		const { bytes } = stripMetadata(join(source, text("SECRET_TAIL")));
		expect([...bytes]).toEqual([...webp(extended(0x20), riff("ICCP", text("prof")), image)]);
		expect([...stripMetadata(source, { removeColorProfile: true }).bytes]).toEqual([...webp(extended(0), image)]);
	});
});

describe("GIF", () => {
	it("keeps the loop and the frames, removes comments and XMP", () => {
		const start = join(text("GIF89a"), [1, 0, 1, 0, 0x80, 0, 0], [0, 0, 0, 255, 255, 255]);
		const loop = join([0x21, 0xff, 11], text("NETSCAPE2.0"), [3, 1, 0, 0, 0]);
		const frame = [0x21, 0xf9, 4, 4, 10, 0, 0, 0, 0x2c, 0, 0, 0, 0, 1, 0, 1, 0, 0, 2, 2, 0x44, 1, 0];
		const comment = join([0x21, 0xfe, 6], text("SECRET"), [0]);
		const xmp = join([0x21, 0xff, 11], text("XMP DataXMP"), [6], text("SECRET"), [0]);
		const { bytes, removed } = stripMetadata(join(start, loop, comment, frame, xmp, [0x3b], text("SECRET")));
		expect([...bytes]).toEqual([...join(start, loop, frame, [0x3b])]);
		expect(removed.map((block) => block.label)).toEqual(["Comment", "XMP", "Data after the end of the picture"]);
	});
});

describe("format detection", () => {
	it("goes by the bytes, not the name", () => {
		expect(sniffFormat(join([0, 0, 0, 24], text("ftypheic")))).toBe("heic");
		expect(sniffFormat(join([0, 0, 0, 24], text("ftypavif")))).toBe("avif");
		expect(sniffFormat(join([0, 0, 0, 24], text("ftypisom")))).toBeNull();
		expect(sniffFormat(text("BM"))).toBe("bmp");
		expect(sniffFormat(text("<?xml version='1.0'?><svg xmlns='x'>"))).toBe("svg");
		expect(sniffFormat(new Uint8Array())).toBeNull();
		expect(() => stripMetadata(text("BM123456"))).toThrow(/Only JPEG, PNG, WebP and GIF/);
	});

	it("reads the rotation tag in both byte orders and ignores nonsense", () => {
		expect(readOrientation(rotationOnlyTiff(3))).toBe(3);
		expect(readOrientation(Uint8Array.of(0x49, 0x49, 42, 0, 8, 0, 0, 0, 1, 0, 0x12, 1, 3, 0, 1, 0, 0, 0, 6, 0, 0, 0))).toBe(6);
		expect(readOrientation(rotationOnlyTiff(9))).toBe(1);
		expect(readOrientation(text("nothing useful here"))).toBe(1);
	});
});
