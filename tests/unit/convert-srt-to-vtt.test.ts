import { describe, expect, it } from "bun:test";
import { SubtitleError, formatTime, guessEncoding, parseSubtitles, renameSubtitle, srtToVtt } from "../../src/lib/text/subtitle-convert";

describe("SRT to WebVTT", () => {
	it("writes the header, full times and points", () => {
		expect(srtToVtt("1\n00:00:01,000 --> 00:00:03,250\nHello\n\n2\n01:02:03,004 --> 01:02:05,600\nTwo\nlines\n").text).toBe(
			"WEBVTT\n\n00:00:01.000 --> 00:00:03.250\nHello\n\n01:02:03.004 --> 01:02:05.600\nTwo\nlines\n",
		);
	});

	it("handles a byte order mark, Windows and old Mac line endings", () => {
		const expected = "WEBVTT\n\n00:00:01.000 --> 00:00:02.000\nA\n\n00:00:03.000 --> 00:00:04.000\nB\n";
		const lines = ["1", "00:00:01,000 --> 00:00:02,000", "A", "", "2", "00:00:03,000 --> 00:00:04,000", "B", ""];
		expect(srtToVtt(`\ufeff${lines.join("\r\n")}`).text).toBe(expected);
		expect(srtToVtt(lines.join("\r")).text).toBe(expected);
	});

	it("reads hours above 99, missing hours and missing milliseconds", () => {
		expect(srtToVtt("1\n100:00:00,000 --> 100:00:01,000\nLong").text).toContain("100:00:00.000 --> 100:00:01.000");
		const short = srtToVtt("1\n01:02 --> 01:04\nNo hours\n\n2\n00:00:05,5 --> 00:00:07\nShort");
		expect(short.text).toContain("00:01:02.000 --> 00:01:04.000");
		expect(short.text).toContain("00:00:05.500 --> 00:00:07.000");
		expect(short.notes.length).toBe(3); // no hours, short fractions, sorted
	});

	it("does not touch commas or dots in the caption text", () => {
		expect(srtToVtt("1\n00:00:01,000 --> 00:00:02,000\nYes, 3,5 metres.").text).toContain("Yes, 3,5 metres.");
	});

	it("keeps bold, italic and underline, drops font tags and escapes the rest", () => {
		const result = srtToVtt('1\n00:00:01,000 --> 00:00:02,000\n<I>Hi</I> <font color="#ff0000">red</font> & 2 < 3 &amp; {b}bold{/b}');
		expect(result.text).toContain("<i>Hi</i> red &amp; 2 &lt; 3 &amp; <b>bold</b>");
		expect(result.notes[0]).toContain("1 font or strikethrough tag was removed");
	});

	it("turns SSA positions into cue settings", () => {
		expect(srtToVtt("1\n00:00:01,000 --> 00:00:02,000\n{\\an8}Top").text).toContain("00:00:02.000 line:0\nTop");
		expect(srtToVtt("1\n00:00:01,000 --> 00:00:02,000 X1:40 X2:600\nPlain").text).toContain("--> 00:00:02.000\nPlain");
	});

	it("keeps a caption that is only a number, and joins text after a blank line", () => {
		const result = srtToVtt("1\n00:00:01,000 --> 00:00:02,000\n1984\n\n2\n00:00:03,000 --> 00:00:04,000\nBefore\n\nAfter\n");
		expect(result.text).toContain("00:00:02.000\n1984\n\n");
		expect(result.text).toContain("Before\nAfter\n");
		expect(result.cueCount).toBe(2);
	});

	it("reports captions that end before they start, with the line", () => {
		const result = srtToVtt("1\n00:00:05,000 --> 00:00:04,000\nBackwards");
		expect(result.notes[0]).toContain("line 2");
	});

	it("explains input it cannot use", () => {
		expect(() => srtToVtt("  ")).toThrow(SubtitleError);
		expect(() => srtToVtt("just text")).toThrow("No subtitle times");
		expect(() => srtToVtt("WEBVTT\n\n00:01.000 --> 00:02.000\nHi")).toThrow("already WebVTT");
	});

	it("formats times by the rules of each format", () => {
		expect(formatTime(3723004, "srt")).toBe("01:02:03,004");
		expect(formatTime(3723004, "vtt")).toBe("01:02:03.004");
	});

	it("recognises text encodings", () => {
		expect(guessEncoding(new TextEncoder().encode("é"))).toEqual({ encoding: "utf-8", certain: true });
		expect(guessEncoding(new Uint8Array([0xff, 0xfe, 0x31, 0]))).toEqual({ encoding: "utf-16le", certain: true });
		expect(guessEncoding(new Uint8Array([0x63, 0x61, 0x66, 0xe9]))).toEqual({ encoding: "windows-1252", certain: false });
	});

	it("names the result after the source", () => {
		expect(renameSubtitle("My.Film.en.srt", "vtt")).toBe("My.Film.en.vtt");
		expect(parseSubtitles("1\n00:00:01,000 --> 00:00:02,000\nA").cues[0].sourceLine).toBe(2);
	});
});
