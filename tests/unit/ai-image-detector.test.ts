import { describe, expect, it } from "bun:test";
import { deflateSync } from "node:zlib";
import { formatOf, judge, readCamera, readParts } from "../../src/lib/privacy/ai-labels";
import { readStyle } from "../../src/lib/privacy/style-signals";

const bytes = (text: string) => new Uint8Array(Buffer.from(text, "latin1"));
const join = (...parts: Uint8Array[]) => new Uint8Array(Buffer.concat(parts));
const u32 = (n: number) => new Uint8Array([n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
const chunk = (type: string, data: Uint8Array) => join(u32(data.length), bytes(type), data, u32(0));
const png = (...chunks: Uint8Array[]) => join(new Uint8Array([0x89]), bytes("PNG\r\n\x1a\n"), chunk("IHDR", new Uint8Array(13)), ...chunks, chunk("IEND", new Uint8Array()));
const segment = (marker: number, data: Uint8Array) => join(new Uint8Array([0xff, marker, (data.length + 2) >> 8, (data.length + 2) & 255]), data);
const jpeg = (...segments: Uint8Array[]) => join(new Uint8Array([0xff, 0xd8]), ...segments, new Uint8Array([0xff, 0xda, 0, 2]));
const xmp = (type: string) => bytes(`http://ns.adobe.com/xap/1.0/\0<x:xmpmeta><rdf:Description Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/${type}"/></x:xmpmeta>`);
const found = async (file: Uint8Array) => judge(await readParts(file));

describe("labels in pictures", () => {
	it("reads the IPTC source type from XMP in a JPEG", async () => {
		expect((await found(jpeg(segment(0xe1, xmp("trainedAlgorithmicMedia")))))[0]).toMatchObject({ strength: "says-ai", title: "Labelled as made with a trained AI model" });
		expect((await found(jpeg(segment(0xe1, xmp("compositeWithTrainedAlgorithmicMedia")))))[0].strength).toBe("says-partly");
		expect((await found(jpeg(segment(0xe1, xmp("digitalCapture")))))[0].strength).toBe("camera");
	});
	it("reads Stable Diffusion settings, plain and compressed", async () => {
		const settings = "a red bicycle in the rain\nNegative prompt: blurry\nSteps: 20, Sampler: Euler a, CFG scale: 7, Seed: 42, Size: 512x512";
		expect((await found(png(chunk("tEXt", bytes(`parameters\0${settings}`)))))[0]).toMatchObject({ strength: "says-ai", quote: settings });
		expect((await found(png(chunk("zTXt", join(bytes("parameters\0\0"), new Uint8Array(deflateSync(settings)))))))[0].quote).toBe(settings);
	});
	it("reads a ComfyUI workflow once", async () => {
		const list = await found(png(chunk("tEXt", bytes('prompt\0{"3":{"class_type":"KSampler"}}')), chunk("tEXt", bytes('workflow\0{"nodes":[]}'))));
		expect(list.map((f) => f.title)).toEqual(["ComfyUI workflow is stored in the file"]);
	});
	it("finds a C2PA record in PNG and names its writer", async () => {
		const data = bytes("\0\0\0\x20jumb\0\0\0\x18jumdc2pa\0c2pa.claim\0oclaim_generatoriTestTool/ and http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia");
		const list = await found(png(chunk("caBX", data)));
		expect(list.map((f) => f.strength)).toEqual(["says-ai", "info"]);
		expect(list[1].detail).toContain("Written by TestTool/");
	});
	it("finds the same record in WebP and AVIF", async () => {
		const record = bytes("\0\0\0\x20jumb\0\0\0\x18jumdc2pa\0c2pa.claim http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia ");
		const le = (n: number) => new Uint8Array([n & 255, (n >>> 8) & 255, (n >>> 16) & 255, n >>> 24]);
		const riff = join(bytes("WEBP"), bytes("VP8 "), le(3), new Uint8Array(4), bytes("C2PA"), le(record.length), record);
		// C2PA specification: a uuid box with this identifier, a "manifest" purpose and an offset in front of the record.
		const id = new Uint8Array([0xd8, 0xfe, 0xc3, 0xd6, 0x1b, 0x0e, 0x48, 0x3c, 0x92, 0x97, 0x58, 0x28, 0x87, 0x7e, 0xc4, 0x81]);
		const box = (type: string, ...data: Uint8Array[]) => join(u32(8 + data.reduce((n, d) => n + d.length, 0)), bytes(type), ...data);
		const avif = join(box("ftyp", bytes("avif\0\0\0\0avifmif1")), box("uuid", id, new Uint8Array(4), bytes("manifest\0"), new Uint8Array(8), record), box("mdat", new Uint8Array(20)));
		for (const file of [join(bytes("RIFF"), le(riff.length), riff), avif]) expect((await found(file)).map((f) => f.strength)).toEqual(["says-ai", "info"]);
	});
	it("says nothing about files without marks", async () => {
		expect(await found(png(chunk("tEXt", bytes("Title\0Una imagen del parque"))))).toEqual([]);
		expect(await found(jpeg())).toEqual([]);
		expect(formatOf(bytes("hello world!"))).toBe("unknown");
		expect(await found(new Uint8Array([0xff, 0xd8, 0xff]))).toEqual([]);
	});
	it("reads camera make and model from EXIF", async () => {
		const tiff = new Uint8Array(64);
		const v = new DataView(tiff.buffer);
		tiff.set(bytes("II*\0"));
		v.setUint32(4, 8, true);
		v.setUint16(8, 2, true);
		for (const [i, tag, at] of [[0, 0x010f, 40], [1, 0x0110, 50]]) {
			v.setUint16(10 + i * 12, tag, true);
			v.setUint16(12 + i * 12, 2, true);
			v.setUint32(14 + i * 12, 6, true);
			v.setUint32(18 + i * 12, at, true);
		}
		tiff.set(bytes("Canon\0"), 40);
		tiff.set(bytes("EOS R\0"), 50);
		expect(readCamera(await readParts(jpeg(segment(0xe1, join(bytes("Exif\0\0"), tiff)))))).toMatchObject({ make: "Canon", model: "EOS R" });
	});
});

describe("style signals", () => {
	it("measures sentences", () => {
		// 2, 4 and 6 words: average 4, standard deviation sqrt(8/3) = 1.63
		const r = readStyle("One two. One two three four. One two three four five six.");
		expect(r).toMatchObject({ words: 12, sentences: 3, averageSentence: 4, spread: 1.6, shortest: 2, longest: 6, variety: 50 });
	});
	it("counts phrases as whole words", () => {
		expect(readStyle("We delve into the landscape. It’s worth noting that landscapes differ.").phrases).toEqual([{ phrase: "delve into", count: 1 }, { phrase: "it's worth noting", count: 1 }, { phrase: "landscape", count: 1 }]);
	});
	it("copes with empty text", () => expect(readStyle("")).toMatchObject({ words: 0, sentences: 0, averageSentence: 0, variety: 0 }));
});
