import { describe, expect, it } from "bun:test";
import { vttToSrt } from "../../src/lib/text/subtitle-convert";

describe("WebVTT to SRT", () => {
	it("numbers the captions, adds hours and uses commas", () => {
		expect(vttToSrt("WEBVTT\n\n00:01.000 --> 00:03.500\nHello\n\n01:00:04.000 --> 01:00:06.000\nTwo\nlines\n").text).toBe(
			"1\r\n00:00:01,000 --> 00:00:03,500\r\nHello\r\n\r\n2\r\n01:00:04,000 --> 01:00:06,000\r\nTwo\r\nlines\r\n",
		);
	});

	it("leaves out the header, notes, styles and cue names", () => {
		const result = vttToSrt(
			"\ufeffWEBVTT - Title\r\nKind: captions\r\n\r\nSTYLE\r\n::cue { color: red }\r\n\r\nNOTE a comment\r\n\r\nintro\r\n00:01.000 --> 00:02.000 line:0 align:start\r\nHi\r\n\r\nNOTE\r\nlast\r\n",
		);
		expect(result.text).toBe("1\r\n00:00:01,000 --> 00:00:02,000\r\nHi\r\n");
		expect(result.notes.join(" ")).toContain("Style and region blocks were left out");
		expect(result.notes.join(" ")).toContain("1 caption had position settings");
	});

	it("writes speaker names, or not", () => {
		const source = "WEBVTT\n\n00:01.000 --> 00:02.000\n<v.loud Mary Ann>Hi <c.yellow>you</c></v>";
		expect(vttToSrt(source).text).toContain("Mary Ann: Hi you");
		expect(vttToSrt(source, { speakers: false }).text).toContain("\r\nHi you\r\n");
	});

	it("keeps bold and italic, drops karaoke times and decodes entities", () => {
		const result = vttToSrt("WEBVTT\n\n00:01.000 --> 00:04.000\n<i.foreign>Bon</i> <00:00:02.000><b>jour</b> Tom &amp; Jerry &lt;3");
		expect(result.text).toContain("<i>Bon</i> <b>jour</b> Tom & Jerry <3");
	});

	it("does not turn the name of the next cue into text", () => {
		expect(vttToSrt("WEBVTT\n\n1\n00:01.000 --> 00:02.000\nA\n\nsecond\n00:03.000 --> 00:04.000\nB").text).toBe(
			"1\r\n00:00:01,000 --> 00:00:02,000\r\nA\r\n\r\n2\r\n00:00:03,000 --> 00:00:04,000\r\nB\r\n",
		);
	});

	it("says when the text is not WebVTT", () => {
		expect(() => vttToSrt("1\n00:00:01,000 --> 00:00:02,000\nHi")).toThrow("does not start with WEBVTT");
	});
});
