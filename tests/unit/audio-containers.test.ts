import { describe, expect, test } from "bun:test";
import { inspectMedia, matroskaFrames, parseAacConfig, wrapAdts } from "@/lib/audio/containers";
import { decodeFailure } from "@/lib/audio/decode";
import { mp3Rate } from "@/lib/audio/mp3";
import { formatClock, recordingName } from "@/lib/audio/recording";

const ascii = (text: string) => [...text].map((letter) => letter.charCodeAt(0));
const u16 = (value: number) => [value >> 8, value & 255];
const u32 = (value: number) => [(value >>> 24) & 255, (value >>> 16) & 255, (value >>> 8) & 255, value & 255];
const zeros = (count: number) => new Array<number>(count).fill(0);
const box = (type: string, ...parts: number[][]) => {
	const body = parts.flat();
	return [...u32(body.length + 8), ...ascii(type), ...body];
};
const file = (bytes: number[]) => new Blob([Uint8Array.from(bytes)]);

// AudioSpecificConfig 0x12 0x10 is AAC-LC, 44100 Hz, stereo (ISO/IEC 14496-3).
const LC_44100_STEREO = [0x12, 0x10];

const esds = (config: number[]) => {
	const specific = [0x05, config.length, ...config];
	const decoder = [0x04, 13 + specific.length, 0x40, 0x15, ...zeros(11), ...specific];
	return box("esds", zeros(4), [0x03, 3 + decoder.length, 0, 1, 0, ...decoder]);
};

function mp4(options: { codec?: string; frames?: number[][]; delay?: number; sound?: boolean } = {}) {
	const { codec = "mp4a", frames = [[1, 2, 3], [4, 5], [6, 7, 8, 9]], delay = 1024, sound = true } = options;
	const start = box("ftyp", ascii("isom"), zeros(4));
	// Two samples in the first chunk, one in the second, with picture bytes between them.
	const data = [...frames[0], ...frames[1], 99, 99, 99, ...frames[2]];
	const first = start.length + 8, second = first + frames[0].length + frames[1].length + 3;
	const entry = box(codec, zeros(6), u16(1), zeros(8), u16(2), u16(16), zeros(4), u32(44100 * 65536), codec === "mp4a" ? esds(LC_44100_STEREO) : []);
	const table = box("stbl",
		box("stsd", zeros(4), u32(1), entry),
		box("stsz", zeros(4), u32(0), u32(3), ...frames.map((frame) => u32(frame.length))),
		box("stsc", zeros(4), u32(2), u32(1), u32(2), u32(1), u32(2), u32(1), u32(1)),
		box("stco", zeros(4), u32(2), u32(first), u32(second)));
	const track = box("trak",
		box("edts", box("elst", zeros(4), u32(1), u32(1000), u32(delay), u32(65536))),
		box("mdia", box("mdhd", zeros(12), u32(44100), u32(88200), zeros(4)), box("hdlr", zeros(8), ascii("soun"), zeros(13)), box("minf", table)));
	const picture = box("trak", box("mdia", box("hdlr", zeros(8), ascii("vide"), zeros(13))));
	return file([...start, ...box("mdat", data), ...box("moov", picture, ...(sound ? [track] : []))]);
}

describe("MP4 and MOV", () => {
	test("reads codec, rate, channels, length and the encoder delay", async () => {
		const info = await inspectMedia(mp4());
		expect(info).toMatchObject({ container: "MP4", hasVideo: true, tracksKnown: true, seconds: 2, sound: { codec: "AAC", rate: 44100, channels: 2 } });
		expect(info.aac?.delay).toBe(1024);
	});

	test("collects the sound frames from between the picture data", async () => {
		const frames = await (await inspectMedia(mp4())).aac?.readFrames();
		expect(frames?.map((frame) => [...frame])).toEqual([[1, 2, 3], [4, 5], [6, 7, 8, 9]]);
	});

	test("a video without a sound track is recognised as silent", async () => {
		const info = await inspectMedia(mp4({ sound: false }));
		expect(info.tracksKnown).toBe(true);
		expect(info.sound).toBeUndefined();
	});

	test("names Dolby sound, which most browsers cannot decode", async () => {
		const info = await inspectMedia(mp4({ codec: "ac-3" }));
		expect(info.sound?.codec).toBe("Dolby Digital (AC-3)");
		expect(info.aac).toBeUndefined();
		expect(decodeFailure("film.mp4", info)).toContain("The sound in film.mp4 is Dolby Digital (AC-3), which this browser cannot decode.");
	});
});

describe("AAC framing", () => {
	test("reads the AudioSpecificConfig, with and without SBR", () => {
		expect(parseAacConfig(Uint8Array.from(LC_44100_STEREO))).toEqual({ objectType: 2, rateIndex: 4, rate: 44100, outputRate: 44100, channelConfig: 2 });
		// HE-AAC: type 5, base 22050 Hz (index 7), stereo, extension 44100 Hz (index 4), then type 2.
		expect(parseAacConfig(Uint8Array.from([0x2b, 0x92, 0x08]))).toMatchObject({ objectType: 2, rate: 22050, outputRate: 44100, channelConfig: 2 });
	});

	test("writes the ADTS header of ISO/IEC 13818-7", () => {
		const config = parseAacConfig(Uint8Array.from(LC_44100_STEREO));
		if (!config) throw new Error("no config");
		// Profile LC (1), rate index 4, two channels, length 9 bytes including the 7-byte header.
		expect([...wrapAdts([Uint8Array.of(0xaa, 0xbb)], config)]).toEqual([0xff, 0xf1, 0x50, 0x80, 0x01, 0x3f, 0xfc, 0xaa, 0xbb]);
	});
});

describe("Matroska blocks", () => {
	const block = (flags: number, ...rest: number[]) => Uint8Array.of(0x82, 0, 0, flags, ...rest);
	const plain = (value: Uint8Array) => matroskaFrames(value)?.frames.map((frame) => [...frame]);

	test("no lacing", () => {
		expect(matroskaFrames(block(0x80, 1, 2, 3))?.track).toBe(2);
		expect(plain(block(0x80, 1, 2, 3))).toEqual([[1, 2, 3]]);
	});
	test("Xiph, fixed and EBML lacing", () => {
		expect(plain(block(0x02, 2, 1, 2, 10, 20, 21, 30))).toEqual([[10], [20, 21], [30]]);
		expect(plain(block(0x04, 1, 1, 2, 3, 4))).toEqual([[1, 2], [3, 4]]);
		// First size 1 (0x81), then a difference of +1 (0xC0 = 64 - 63).
		expect(plain(block(0x06, 2, 0x81, 0xc0, 10, 20, 21, 30))).toEqual([[10], [20, 21], [30]]);
	});
});

describe("other files", () => {
	test("WAV and FLAC report their own sample rate", async () => {
		const wav = [...ascii("RIFF"), 0, 0, 0, 0, ...ascii("WAVEfmt "), 16, 0, 0, 0, 1, 0, 1, 0, 0x80, 0xbb, 0, 0, 0, 0x77, 1, 0, 2, 0, 16, 0, ...ascii("data"), 0, 0, 0, 0];
		expect((await inspectMedia(file(wav))).sound).toEqual({ codec: "PCM", channels: 1, rate: 48000 });
		// STREAMINFO: 96000 Hz is 0x17700 in 20 bits, then channels - 1 in 3 bits.
		const flac = [...ascii("fLaC"), 0, 0, 0, 34, ...zeros(10), 0x17, 0x70, 0x03, 0x70, ...zeros(20)];
		expect((await inspectMedia(file(flac))).sound).toMatchObject({ codec: "FLAC", rate: 96000, channels: 2 });
	});

	test("MP3 is found after an ID3 tag and one stray sync byte is not enough", async () => {
		// 0xFB 0x90 is MPEG-1 layer III, 128 kbps, 44100 Hz: 417 bytes per frame.
		const frame = [0xff, 0xfb, 0x90, 0x00, ...zeros(413)];
		const tagged = [...ascii("ID3"), 4, 0, 0, 0, 0, 0, 20, ...zeros(20), ...frame, ...frame, ...frame];
		expect(await inspectMedia(file(tagged))).toMatchObject({ container: "MP3", sound: { codec: "MP3", rate: 44100, channels: 2 } });
		expect((await inspectMedia(file([0xff, 0xfb, 0x90, 0x00, ...zeros(600)]))).container).toBeUndefined();
	});

	test("a text file with a media name is not media", async () => {
		const info = await inspectMedia(new Blob(["<html>not found</html>"]));
		expect(info.container).toBeUndefined();
		expect(decodeFailure("song.mp3", info)).toContain("not an audio or video file");
	});
});

describe("small helpers", () => {
	test("MP3 output rate stays in the family of the source", () => {
		expect([44100, 48000, 32000, 22050, 88200, 96000, 16000, 8000].map(mp3Rate)).toEqual([44100, 48000, 32000, 44100, 44100, 48000, 48000, 48000]);
	});
	test("recorder clock and names", () => {
		expect([0, 9.9, 75, 3675].map(formatClock)).toEqual(["0:00", "0:09", "1:15", "1:01:15"]);
		expect(recordingName(new Date(2026, 2, 5, 9, 7, 4))).toBe("recording-2026-03-05-0907-04");
	});
});
