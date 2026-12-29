import { describe, expect, it } from "bun:test";
import { convertName, convertNames, convertProse, splitWords } from "@/lib/text/case";

describe("case converter: names in code", () => {
	// Expected values follow the camelCase algorithm in the Google Java Style
	// Guide, section 5.3 (its own examples are the first four rows).
	const camel: [string, string][] = [
		["XML HTTP request", "xmlHttpRequest"],
		["new customer ID", "newCustomerId"],
		["inner stopwatch", "innerStopwatch"],
		["supports IPv6 on iOS?", "supportsIpv6OnIos"],
		["user_id", "userId"],
		["parseHTMLString", "parseHtmlString"],
		["background-color", "backgroundColor"],
		["DON'T STOP", "dontStop"],
	];
	for (const [input, output] of camel) it(`camelCase: ${input}`, () => expect(convertName(input, "camel")).toBe(output));

	it("writes one phrase in every name style", () => {
		const phrase = "Total order value";
		expect(convertName(phrase, "camel")).toBe("totalOrderValue");
		expect(convertName(phrase, "pascal")).toBe("TotalOrderValue");
		expect(convertName(phrase, "snake")).toBe("total_order_value");
		expect(convertName(phrase, "kebab")).toBe("total-order-value");
		expect(convertName(phrase, "constant")).toBe("TOTAL_ORDER_VALUE");
		expect(convertName(phrase, "dot")).toBe("total.order.value");
		expect(convertName(phrase, "path")).toBe("total/order/value");
	});

	it("keeps digits with the word before them", () => {
		expect(splitWords("utf8Encoder")).toEqual(["utf8", "Encoder"]);
		expect(splitWords("SHA256Hash")).toEqual(["SHA256", "Hash"]);
		expect(splitWords("3DModel")).toEqual(["3D", "Model"]);
		expect(splitWords("iPhone15Pro")).toEqual(["iphone15", "Pro"]);
	});

	it("keeps accents, vowel signs and plural acronyms together", () => {
		expect(convertName("Cafe\u0301 Menü", "snake")).toBe("café_menü");
		expect(convertName("हिन्दी नाम", "kebab")).toBe("हिन्दी-नाम");
		expect(convertName("userIDs", "constant")).toBe("USER_IDS");
	});

	it("treats each line as its own name", () => {
		expect(convertNames("first name\n\nlast name", "pascal")).toBe("FirstName\n\nLastName");
	});
});

describe("case converter: text", () => {
	it("matches the example shown on the page", () => {
		expect(convertProse("hello sopkit tools", "title")).toBe("Hello Sopkit Tools");
		expect(convertProse("hello sopkit tools", "upper")).toBe("HELLO SOPKIT TOOLS");
		expect(convertProse("hello sopkit tools", "sentence")).toBe("Hello sopkit tools");
	});

	it("title case handles brackets, accents and apostrophes", () => {
		expect(convertProse("(draft) émile's guide, don't skip", "title")).toBe("(Draft) Émile's Guide, Don't Skip");
	});

	it("title case fixes shouting but leaves deliberate capitals", () => {
		expect(convertProse("SALE ENDS FRIDAY", "title")).toBe("Sale Ends Friday");
		expect(convertProse("how NASA tests an iPhone", "title")).toBe("How NASA Tests An iPhone");
	});

	it("alternates and inverts letters", () => {
		expect(convertProse("abcd", "alternating")).toBe("aBcD");
		expect(convertProse("Hello World", "inverse")).toBe("hELLO wORLD");
	});
});
