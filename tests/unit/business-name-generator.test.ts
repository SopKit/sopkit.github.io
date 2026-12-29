import { describe, expect, test } from "bun:test";
import { businessNames, coined, letterCount, titled, type NameInput } from "@/lib/business/business-names";

const base: NameInput = { word: "coffee", owner: "", place: "", kind: "food", feel: "warm", maxLetters: 24, set: 0 };

describe("business-name-generator", () => {
	test("every name is unique, within the length and built from the entry or the lists", () => {
		for (let set = 0; set < 40; set++) {
			const names = businessNames({ ...base, owner: "Priya", place: "Pune", maxLetters: 16, set }).flatMap((g) => g.names);
			expect(new Set(names.map((n) => n.toLowerCase())).size).toBe(names.length);
			for (const name of names) {
				expect(letterCount(name)).toBeLessThanOrEqual(16);
				expect(name).not.toMatch(/undefined|(.)\1\1/i);
			}
		}
	});
	test("the same set gives the same names and the next set gives others", () => {
		expect(businessNames(base)).toEqual(businessNames(base));
		expect(businessNames({ ...base, set: 1 })).not.toEqual(businessNames(base));
	});
	test("owner and place groups appear only when filled in", () => {
		expect(businessNames(base).map((g) => g.title)).not.toContain("With your name");
		const groups = businessNames({ ...base, owner: "james", place: "pune", maxLetters: 40 });
		expect(groups.find((g) => g.title === "With your name")?.names).toContain("James' Coffee");
		expect(groups.find((g) => g.title === "With your place")?.names).toContain("Coffee of Pune");
	});
	test("capitals, symbols and other scripts", () => {
		expect(titled("  hand-made  soap!! ")).toBe("Hand-made Soap");
		expect(titled("IBMfan tools")).toBe("IBMfan Tools");
		expect(titled("चाय")).toBe("चाय");
		expect(businessNames({ ...base, word: "!!!" })).toEqual([]);
	});
	test("coined words lose their closing vowels", () => {
		expect(coined("Coffee", "ista")).toBe("Coffista");
		expect(coined("Tea", "ista")).toBe("");
	});
});
