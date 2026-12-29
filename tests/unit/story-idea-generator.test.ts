import { describe, expect, test } from "bun:test";
import { GENRES, ideaCount, ideaText, nextIdea, STORY_LISTS, STORY_PARTS } from "@/lib/writers/story-ideas";

describe("story-idea-generator", () => {
	test("no phrase is shared between genres and every phrase has the right form", () => {
		const seen = new Set<string>();
		for (const { value } of GENRES) {
			for (const part of STORY_PARTS) {
				for (const phrase of STORY_LISTS[value][part]) {
					expect(seen.has(phrase)).toBe(false);
					seen.add(phrase);
					if (part === "who") expect(phrase).toMatch(/^an? /);
					if (part === "where") expect(phrase).toMatch(/^(in|on|at|aboard|along) /);
					if (part === "obstacle" || part === "turn") expect(phrase).toMatch(/^[A-Z].*\.$/);
					if (part === "problem") expect(phrase).toMatch(/^[a-z].*[a-z0-9]$/);
				}
			}
		}
	});
	test("kept parts stay and the others change", () => {
		for (let seed = 0; seed < 50; seed++) {
			const first = nextIdea("horror", seed);
			const next = nextIdea("horror", seed + 1000, first, ["who", "turn"]);
			expect(next.who).toBe(first.who);
			expect(next.turn).toBe(first.turn);
			for (const part of ["where", "problem", "obstacle"] as const) expect(next[part]).not.toBe(first[part]);
		}
	});
	test("text and count", () => {
		expect(ideaText("mystery", { who: 0, where: 0, problem: 0, obstacle: 0, turn: 0 })).toBe(
			"In a seaside hotel closed for the winter, a night-shift librarian finds a body that everyone claims not to know. Every witness tells the same story, word for word. The victim planned it.",
		);
		expect(ideaCount("mystery")).toBe(8 * 8 * 8 * 6 * 6);
	});
});
