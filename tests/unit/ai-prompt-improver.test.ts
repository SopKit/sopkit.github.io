import { expect, test } from "bun:test";
import { checkPrompt, completePrompt } from "../../src/lib/ai/prompt-checklist";

test("a complete prompt comes back unchanged, once", () => {
	const prompt = "You are a chef. Write a table of 5 dals for my blog, at most 80 words. For example masoor.";
	expect(checkPrompt(prompt).every((part) => part.found)).toBe(true);
	expect(completePrompt(prompt)).toBe(prompt);
});
test("only missing parts are added", () => {
	const result = completePrompt("Write a list of dals.");
	expect(result.startsWith("Write a list of dals.\n\nYou are [")).toBe(true);
	expect(result).not.toContain("Give the answer as");
	expect(completePrompt("  ")).toBe("");
});
