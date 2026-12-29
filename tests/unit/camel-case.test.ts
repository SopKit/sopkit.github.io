import { describe, expect, it } from "bun:test";
import { convertName, variableNameProblem } from "@/lib/text/case";

describe("camelCase page options", () => {
	it("keeps acronyms only when asked, and never from CONSTANT_CASE", () => {
		expect(convertName("parseHTMLString", "camel")).toBe("parseHtmlString");
		expect(convertName("parseHTMLString", "camel", { keepAcronyms: true })).toBe("parseHTMLString");
		expect(convertName("userIDs", "camel", { keepAcronyms: true })).toBe("userIDs");
		expect(convertName("HTML parser", "camel", { keepAcronyms: true })).toBe("htmlParser");
		expect(convertName("USER_ID", "camel", { keepAcronyms: true })).toBe("userId");
	});

	it("can treat numbers as words", () => {
		expect(convertName("top 10list", "camel", { splitDigits: true })).toBe("top10List");
	});

	it("flags names JavaScript will not accept", () => {
		expect(variableNameProblem("2ndPlace")).toBe("starts with a digit");
		expect(variableNameProblem("class")).toBe("is a reserved word in JavaScript");
		expect(variableNameProblem("userId")).toBeNull();
	});
});
