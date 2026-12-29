import { describe, expect, it } from "bun:test";
import { gitHubLinks, parseGitHubUrl } from "@/lib/dev/github-url";

describe("GitHub addresses", () => {
	it("reads every way of writing a repository", () => {
		for (const input of ["https://github.com/vitejs/vite", "http://www.github.com/vitejs/vite/", "github.com/vitejs/vite", "vitejs/vite", "git@github.com:vitejs/vite.git", "ssh://git@github.com/vitejs/vite.git", "git+https://github.com/vitejs/vite.git"]) {
			expect(parseGitHubUrl(input)).toMatchObject({ owner: "vitejs", repo: "vite", kind: "Repository" });
		}
	});
	it("splits a file address and keeps the line range", () => {
		expect(parseGitHubUrl("https://github.com/vitejs/vite/blob/main/packages/vite/package.json#L10-L20")).toMatchObject({ kind: "File", ref: "main", path: "packages/vite/package.json", lines: "10–20", uncertain: false });
	});
	it("asks for help with a branch that has a slash, then uses it", () => {
		const url = "https://github.com/a/b/blob/feature/login/src/x.ts";
		expect(parseGitHubUrl(url)).toMatchObject({ ref: "feature", uncertain: true });
		expect(parseGitHubUrl(url, "feature/login")).toMatchObject({ ref: "feature/login", path: "src/x.ts", uncertain: false });
		expect(() => parseGitHubUrl(url, "main")).toThrow("does not contain");
	});
	it("builds the raw link, also with characters that need escaping", () => {
		const links = new Map(gitHubLinks(parseGitHubUrl("https://github.com/a/b/blob/main/docs/my%20file%23.md")));
		expect(links.get("Raw file")).toBe("https://raw.githubusercontent.com/a/b/main/docs/my%20file%23.md");
	});
	it("recognises pull requests, commits, releases and raw addresses", () => {
		expect(parseGitHubUrl("https://github.com/a/b/pull/42/files")).toMatchObject({ kind: "Pull request", number: "42" });
		expect(parseGitHubUrl("https://github.com/a/b/releases/tag/v1.0")).toMatchObject({ kind: "Release", ref: "v1.0" });
		expect(parseGitHubUrl("https://raw.githubusercontent.com/a/b/refs/heads/main/x.txt")).toMatchObject({ kind: "File", ref: "main", path: "x.txt" });
	});
	it("explains addresses that are not repositories", () => {
		expect(() => parseGitHubUrl("https://gitlab.com/a/b")).toThrow("gitlab.com");
		expect(() => parseGitHubUrl("https://github.com/vitejs")).toThrow("profile of vitejs");
		expect(() => parseGitHubUrl("https://github.com/marketplace/actions")).toThrow("not a repository");
	});
});
