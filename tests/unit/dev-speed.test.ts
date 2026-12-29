import { describe, expect, test } from "bun:test";
import { cleanCode, mostMissed, press, score, SNIPPETS, START } from "@/lib/typing/code-typing";

describe("code typing test", () => {
	const code = "if (a) {\n    b();\n\n    c();\n}";

	test("a wrong key does not move on and is counted for the expected character", () => {
		const progress = press(code, START, "if [(a) ");
		expect(progress).toEqual({ at: 7, right: 7, wrong: 1, missed: { "(": 1 } });
	});

	test("fills in indents and passes empty lines after Enter", () => {
		const progress = press(code, START, "if (a) {\nb();\nc();\n}");
		expect(progress.at).toBe(code.length);
		expect(progress.wrong).toBe(0);
		expect(progress.right).toBe(20);
	});

	test("accepts the curly quotes of phone keyboards and ignores keys after the end", () => {
		expect(press("\"a'", START, "“a’zzz")).toMatchObject({ at: 3, right: 3, wrong: 0 });
	});

	test("scores five keys as one word", () => {
		// 200 keys in one minute are 40 words; 200 of 250 presses are 80%.
		expect(score({ right: 200, wrong: 50 }, 60_000)).toEqual({ wpm: 40, perMinute: 200, accuracy: 80, seconds: 60 });
		expect(score({ right: 0, wrong: 0 }, 0)).toMatchObject({ wpm: 0, accuracy: 100 });
	});

	test("cleans pasted code", () => {
		expect(cleanCode("\r\n\tif x:  \r\n\t\ty\r\n\r\n")).toBe("    if x:\n        y");
	});

	test("lists the most missed characters first", () => {
		expect(mostMissed({ a: 1, "{": 4, ";": 2 }).map(([key]) => key)).toEqual(["{", ";", "a"]);
	});

	test("every text can be typed on a plain keyboard", () => {
		for (const { code: text, name } of SNIPPETS) {
			expect(`${name}: ${/[^\n\x20-\x7e]/.test(text)}`).toBe(`${name}: false`);
			expect(cleanCode(text)).toBe(text);
			const keys = text.replace(/\n[\n ]*/g, "\n");
			expect(press(text, START, keys)).toMatchObject({ at: text.length, wrong: 0 });
		}
	});
});
