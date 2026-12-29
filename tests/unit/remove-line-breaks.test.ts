import { describe, expect, test } from "bun:test";
import { joinLines } from "@/lib/text/line-tools";

const options = { keepParagraphs: true, joiner: " " as const, mendHyphens: true };

describe("remove line breaks", () => {
	test("rejoins hard-wrapped paragraphs and mends split words", () => {
		const result = joinLines("The library opens on week-\r\ndays and closes at six. Members\r\nmay borrow.\r\n\r\nLate returns\r\ncost ten rupees.", options);
		expect(result.text).toBe("The library opens on weekdays and closes at six. Members may borrow.\n\nLate returns cost ten rupees.");
		expect(result).toMatchObject({ removed: 3, paragraphs: 2 });
	});
	test("one paragraph", () => {
		expect(joinLines("one\ntwo\n\n \nthree", { ...options, keepParagraphs: false }).text).toBe("one two three");
	});
	test("a hyphen before a capital or digit is real", () => {
		expect(joinLines("COVID-\n19 and Anglo-\nIndian", options).text).toBe("COVID-19 and Anglo-Indian");
	});
	test("leaves hyphens alone when asked", () => {
		expect(joinLines("well-\nknown", { ...options, mendHyphens: false }).text).toBe("well- known");
	});
	test("no space for Chinese", () => {
		expect(joinLines("你好\n世界", { ...options, joiner: "" }).text).toBe("你好世界");
	});
	test("empty input", () => {
		expect(joinLines("", options)).toMatchObject({ text: "", removed: 0, paragraphs: 0 });
	});
});
