import { describe, expect, test } from "bun:test";
import { joinSpeech, nonLatinShare, speechWindows, splitForSpeech } from "../../src/lib/audio/speech";

const texts = (script: string, limit: number) => splitForSpeech(script, limit).map(({ text }) => text);

describe("splitForSpeech", () => {
	test("packs whole sentences up to the limit", () => {
		expect(texts("One two three. Four five six. Seven eight nine.", 30)).toEqual(["One two three. Four five six.", "Seven eight nine."]);
	});

	test("does not end a sentence inside a number or an address", () => {
		expect(texts("Version 3.5 is on sopkit.space now. It costs 0.00 dollars.", 40)).toEqual(["Version 3.5 is on sopkit.space now.", "It costs 0.00 dollars."]);
	});

	test("cuts an endless sentence at a comma, then at a space, then anywhere", () => {
		expect(texts("alpha beta gamma, delta epsilon zeta", 20)).toEqual(["alpha beta gamma,", "delta epsilon zeta"]);
		expect(texts("alpha beta gamma delta", 12)).toEqual(["alpha beta", "gamma delta"]);
		expect(texts("a".repeat(25), 10)).toEqual(["a".repeat(10), "a".repeat(10), "a".repeat(5)]);
	});

	test("pauses between paragraphs but not after the last one", () => {
		expect(splitForSpeech("First.\n\nSecond.\r\n \r\nThird.", 100)).toEqual([
			{ text: "First.", pause: 0.4 },
			{ text: "Second.", pause: 0.4 },
			{ text: "Third.", pause: 0 },
		]);
	});

	test("keeps a heading without a full stop apart from the next line", () => {
		expect(texts("Shopping list\nMilk and bread.", 100)).toEqual(["Shopping list", "Milk and bread."]);
	});

	test("reads Hindi and Chinese sentence marks", () => {
		expect(texts("यह पहला वाक्य है। यह दूसरा है।", 20)).toEqual(["यह पहला वाक्य है।", "यह दूसरा है।"]);
		expect(texts("你好。再见。", 4)).toEqual(["你好。", "再见。"]);
	});

	test("loses no word of a long script, and no piece is over the limit", () => {
		const script = Array.from({ length: 90 }, (_, index) => `Sentence ${index} has a few words, and some of them are quite long indeed.`).join(" ");
		const pieces = texts(script, 250);
		expect(pieces.join(" ")).toBe(script);
		expect(Math.max(...pieces.map((piece) => piece.length))).toBeLessThanOrEqual(250);
	});

	test("gives nothing for an empty script", () => {
		expect(splitForSpeech(" \n\n ", 100)).toEqual([]);
	});
});

test("nonLatinShare tells English from other scripts", () => {
	expect(nonLatinShare("Café at 9:30")).toBe(0);
	expect(nonLatinShare("नमस्ते")).toBe(1);
	expect(nonLatinShare("123")).toBe(0);
});

test("joinSpeech puts silence between the parts only", () => {
	const joined = joinSpeech([{ samples: new Float32Array([1, 1]), pause: 0.5 }, { samples: new Float32Array([1]), pause: 0.5 }], 4);
	expect([...joined]).toEqual([1, 1, 0, 0, 1]);
});

describe("speechWindows", () => {
	const rate = 100;
	const noise = (seconds: number) => Float32Array.from({ length: seconds * rate }, (_, index) => (index % 2 ? 0.5 : -0.5));

	test("cuts at the quiet moment", () => {
		const samples = noise(50);
		samples.fill(0, 24 * rate, 24.4 * rate);
		const windows = speechWindows(samples, rate);
		expect(windows[0].end / rate).toBeGreaterThan(24);
		expect(windows[0].end / rate).toBeLessThan(24.4);
		expect(windows.at(-1)!.end).toBe(samples.length);
		windows.slice(1).forEach((window, index) => expect(window.start).toBe(windows[index].end));
	});

	test("never makes a window longer than Whisper can hear", () => {
		for (const window of speechWindows(noise(200), rate)) expect((window.end - window.start) / rate).toBeLessThanOrEqual(28);
	});

	test("marks silence", () => {
		expect(speechWindows(new Float32Array(10 * rate), rate)).toEqual([{ start: 0, end: 1000, silent: true }]);
		expect(speechWindows(noise(5), rate)[0].silent).toBe(false);
	});
});
