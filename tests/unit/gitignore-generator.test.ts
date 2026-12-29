import { describe, expect, it } from "bun:test";
import { buildGitignore, IGNORE_TEMPLATES } from "@/lib/dev/gitignore";

describe("gitignore builder", () => {
	it("joins sections and drops patterns an earlier section has", () => {
		const { text, duplicates } = buildGitignore(["python", "java", "rust"]);
		expect(text.match(/^target\/$/gm)).toHaveLength(1);
		expect(duplicates).toBeGreaterThan(0);
		expect(text.endsWith("\n")).toBe(true);
	});
	it("adds own lines last, so they can override", () => {
		const { text } = buildGitignore(["logs"], "!keep.log\n\n");
		expect(text.trimEnd().endsWith("##### This project #####\n!keep.log")).toBe(true);
	});
	it("returns nothing for an empty choice", () => {
		expect(buildGitignore([])).toEqual({ text: "", patterns: 0, duplicates: 0 });
	});
	it("never ignores lock files or the shared editor settings", () => {
		const all = buildGitignore(IGNORE_TEMPLATES.map(({ id }) => id)).text.split("\n");
		for (const name of ["package-lock.json", "yarn.lock", "Cargo.lock", "go.sum", ".terraform.lock.hcl"]) expect(all).not.toContain(name);
		expect(all).toContain("!.vscode/settings.json");
	});
});
