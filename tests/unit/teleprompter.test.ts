import { describe, expect, it } from "bun:test";
import {
	advance,
	buildTrack,
	clampWpm,
	contrastRatio,
	countWords,
	formatClock,
	indexAtWord,
	linesFromWordTops,
	offsetAtWord,
	parseDuration,
	secondsForWords,
	splitScript,
	stepIndex,
	wordAtOffset,
	wordSpans,
	wpmForDuration,
} from "@/lib/teleprompter/timing";
import { DEFAULT_SETTINGS, readSettings } from "@/lib/teleprompter/settings";

describe("words", () => {
	it("counts spoken words and ignores loose punctuation", () => {
		expect(countWords("Good evening, and welcome.")).toBe(4);
		expect(countWords("Costs fell – by 12% – last year")).toBe(6);
		expect(countWords("  \n\t ")).toBe(0);
		expect(countWords("नमस्ते, आप कैसे हैं?")).toBe(4);
	});

	it("gives the position of each word", () => {
		expect(wordSpans("Hi  there")).toEqual([
			{ start: 0, end: 2 },
			{ start: 4, end: 9 },
		]);
	});

	it("splits text that has no spaces", () => {
		// 我 / 喜欢 / 喝 / 茶
		expect(countWords("我喜欢喝茶。")).toBeGreaterThan(1);
		expect(countWords("我喜欢喝茶。")).toBeLessThan(6);
	});

	it("splits a script into paragraphs with running word counts", () => {
		expect(splitScript("\nOne two three.\r\nFour five.\n\n\n  Six.  \n")).toEqual([
			{ text: "One two three.", words: 3, startWord: 0, gap: false },
			{ text: "Four five.", words: 2, startWord: 3, gap: false },
			{ text: "Six.", words: 1, startWord: 5, gap: true },
		]);
		expect(splitScript("")).toEqual([]);
	});
});

describe("time", () => {
	it("turns words and speed into time and back", () => {
		expect(secondsForWords(650, 130)).toBe(300); // 650 words at 130 wpm = 5 minutes
		expect(secondsForWords(1, 60)).toBe(1);
		expect(wpmForDuration(650, 300)).toBe(130);
		expect(wpmForDuration(100, 0)).toBe(0);
	});

	it("formats and reads clock times", () => {
		expect(formatClock(0)).toBe("0:00");
		expect(formatClock(245)).toBe("4:05");
		expect(formatClock(3723)).toBe("1:02:03");
		expect(parseDuration("4:30")).toBe(270);
		expect(parseDuration("4.5")).toBe(270);
		expect(parseDuration("4,5")).toBe(270);
		expect(parseDuration("0")).toBeNull();
		expect(parseDuration("4:75")).toBeNull();
		expect(parseDuration("soon")).toBeNull();
	});

	it("keeps speed within limits", () => {
		expect(clampWpm(10)).toBe(40);
		expect(clampWpm(1000)).toBe(300);
		expect(clampWpm(Number.NaN)).toBe(130);
	});

	it("covers the same words in the same time at any frame rate", () => {
		const run = (fps: number) => {
			let w = 0;
			for (let i = 0; i < fps * 30; i++) w = advance(w, 1 / fps, 120, 1000);
			return w;
		};
		expect(run(30)).toBeCloseTo(60, 6); // 30 s at 120 wpm
		expect(run(60)).toBeCloseTo(60, 6);
		expect(run(144)).toBeCloseTo(60, 6);
	});

	it("does not leap after a sleeping tab and stops at the end", () => {
		expect(advance(10, 60, 120, 1000)).toBe(10.5); // capped at 0.25 s
		expect(advance(99.9, 0.2, 120, 100)).toBe(100);
		expect(advance(5, -1, 120, 100)).toBe(5);
	});
});

describe("track", () => {
	// Four lines of 10, 10, 2 and 10 words, 60 px apart, after a 40 px start.
	const tops = [...Array(10).fill(40), ...Array(10).fill(100), ...Array(2).fill(160), ...Array(10).fill(220)];
	const lines = linesFromWordTops(tops, 30);
	const track = buildTrack(lines, tops.length, 240);

	it("groups words into lines, measured from the first line", () => {
		expect(lines).toEqual([
			{ top: 0, firstWord: 0 },
			{ top: 60, firstWord: 10 },
			{ top: 120, firstWord: 20 },
			{ top: 180, firstWord: 22 },
		]);
	});

	it("starts at the top and ends exactly at the end", () => {
		expect(offsetAtWord(track, 0)).toBe(0);
		expect(offsetAtWord(track, 32)).toBe(240);
		expect(offsetAtWord(track, -5)).toBe(0);
		expect(offsetAtWord(track, 99)).toBe(240);
	});

	it("never moves backwards and stays within a line of the word being read", () => {
		for (let w = 0; w < 32; w += 0.25) {
			expect(offsetAtWord(track, w + 0.25)).toBeGreaterThan(offsetAtWord(track, w));
			const line = lines[indexAtWord(lines.map((l) => l.firstWord), w)];
			const offset = offsetAtWord(track, w);
			expect(offset).toBeGreaterThan(line.top - 60);
			expect(offset).toBeLessThan(line.top + 120);
		}
	});

	it("is a straight line when every line holds the same number of words", () => {
		const even = buildTrack(
			Array.from({ length: 20 }, (_, i) => ({ top: i * 50, firstWord: i * 8 })),
			160,
			1000,
		);
		for (const w of [0, 13, 80, 121.5, 160]) expect(offsetAtWord(even, w)).toBeCloseTo((w / 160) * 1000, 6);
	});

	it("finds the word again after scrolling by hand", () => {
		for (const w of [0, 3.5, 12, 21.25, 31.9, 32]) expect(wordAtOffset(track, offsetAtWord(track, w))).toBeCloseTo(w, 6);
		expect(wordAtOffset(track, -50)).toBe(0);
		expect(wordAtOffset(track, 9999)).toBe(32);
	});

	it("handles an empty script", () => {
		const empty = buildTrack([], 0, 0);
		expect(offsetAtWord(empty, 0)).toBe(0);
		expect(wordAtOffset(empty, 10)).toBe(0);
	});

	it("steps between paragraphs, going back to the start of the current one first", () => {
		const starts = [0, 40, 95];
		expect(indexAtWord(starts, 39.9)).toBe(0);
		expect(indexAtWord(starts, 40)).toBe(1);
		expect(stepIndex(starts, 10, 1)).toBe(1);
		expect(stepIndex(starts, 60, -1)).toBe(1);
		expect(stepIndex(starts, 41, -1)).toBe(0);
		expect(stepIndex(starts, 120, 1)).toBe(2);
		expect(stepIndex(starts, 0, -1)).toBe(0);
	});
});

describe("settings and colour", () => {
	it("matches the WCAG reference ratios", () => {
		expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
		expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
		expect(contrastRatio("#ff0000", "#ff0000")).toBe(1);
	});

	it("repairs saved settings", () => {
		expect(readSettings(null)).toEqual(DEFAULT_SETTINGS);
		expect(readSettings({ wpm: 5, fontSize: 9999, countdown: 4, textColor: "red", mirrorX: true })).toEqual({
			...DEFAULT_SETTINGS,
			wpm: 40,
			fontSize: 160,
			mirrorX: true,
		});
	});
});
