import { describe, expect, test } from "bun:test";
import { phrasesFromText, phrasesFromTopic, toHashtag } from "../../src/lib/writers/hashtags";

describe("toHashtag", () => {
	test("joins words and keeps existing capitals", () => {
		expect(toHashtag("dog training")).toBe("#DogTraining");
		expect(toHashtag("NASA iPhone app")).toBe("#NASAiPhoneApp");
		expect(toHashtag("dog training", "lower")).toBe("#dogtraining");
	});
	test("punctuation is dropped and digits alone are refused", () => {
		expect(toHashtag("mum's café & bar!")).toBe("#MumsCaféBar");
		expect(toHashtag("2026")).toBe("");
		expect(toHashtag("top 10")).toBe("#Top10");
		expect(toHashtag("&&&")).toBe("");
	});
	test("Hindi vowel signs survive", () => {
		expect(toHashtag("हिंदी कविता")).toBe("#हिंदीकविता");
	});
});

describe("phrasesFromText", () => {
	test("repeated phrases come before single words, links and handles are ignored", () => {
		const text = "Sourdough bread at home. My sourdough bread needs a hot oven. Recipe: https://example.com/bread @baker #BakingDay";
		const phrases = phrasesFromText(text).map((p) => p.phrase.toLowerCase());
		expect(phrases[0]).toBe("bakingday");
		expect(phrases[1]).toBe("sourdough bread");
		expect(phrases).toContain("hot oven");
		expect(phrases.join(" ")).not.toMatch(/https|example|baker\b/);
		expect(phrases).not.toContain("sourdough");
	});
	test("phrases never cross a full stop, comma or small word", () => {
		const phrases = phrasesFromText("Fresh paint, clean floors. Doors open").map((p) => p.phrase);
		expect(phrases).not.toContain("paint clean");
		expect(phrases).not.toContain("floors Doors");
	});
	test("empty and filler-only text gives nothing", () => {
		expect(phrasesFromText("")).toEqual([]);
		expect(phrasesFromText("it is what it is")).toEqual([]);
	});
});

test("topic mode combines only what was typed", () => {
	const tags = phrasesFromTopic({ topic: "dog training", audience: "new owners", place: "Pune", brand: "Paws & Co", format: "tips" }).map((p) => toHashtag(p));
	expect(tags).toEqual([
		"#PawsCo", "#PuneDogTraining", "#DogTraining", "#DogTrainingTips", "#DogTrainingAdvice", "#DogTrainingForNewOwners",
		"#DogTrainingInPune", "#NewOwners", "#PuneNewOwners", "#Pune",
	]);
	expect(phrasesFromTopic({ topic: "", audience: "", place: "", brand: "", format: "general" })).toEqual([]);
});
