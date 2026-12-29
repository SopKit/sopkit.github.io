import { describe, expect, it } from "bun:test";
import { buildCommitMessage, checkCommit } from "@/lib/dev/conventional-commit";

const parts = { type: "feat", scope: "", summary: "", body: "", breaking: false, breakingNote: "", footers: "" };

describe("Conventional Commits 1.0.0 examples", () => {
	it("builds the examples printed in the specification", () => {
		expect(buildCommitMessage({ ...parts, summary: "allow provided config object to extend other configs", breakingNote: "`extends` key in config file is now used for extending other config files" }).message)
			.toBe("feat!: allow provided config object to extend other configs\n\nBREAKING CHANGE: `extends` key in config file is now used for extending other config files");
		expect(buildCommitMessage({ ...parts, scope: "api", breaking: true, summary: "send an email to the customer when a product is shipped" }).header).toBe("feat(api)!: send an email to the customer when a product is shipped");
		expect(buildCommitMessage({ ...parts, type: "fix", summary: "prevent racing of requests", body: "Introduce a request id.\n\nRemove timeouts.", footers: "Reviewed-by: Z\nRefs: #123" }).message)
			.toBe("fix: prevent racing of requests\n\nIntroduce a request id.\n\nRemove timeouts.\n\nReviewed-by: Z\nRefs: #123");
	});
	it("rejects footers and scopes the specification does not allow", () => {
		expect(() => buildCommitMessage({ ...parts, summary: "x", footers: "Reviewed by: Z" })).toThrow("Use hyphens");
		expect(buildCommitMessage({ ...parts, summary: "x", footers: "Closes #12" }).message).toEndWith("\n\nCloses #12");
		expect(() => buildCommitMessage({ ...parts, summary: "x", scope: "a: b" })).toThrow("single noun");
		expect(() => buildCommitMessage(parts)).toThrow("Enter a description");
	});
	it("names the release a commit calls for", () => {
		expect(checkCommit("feat: x", { ...parts, summary: "x" }, false)[0]).toContain("minor");
		expect(checkCommit("fix: x", { ...parts, type: "fix", summary: "x" }, false)[0]).toContain("patch");
		expect(checkCommit("docs!: x", { ...parts, type: "docs", summary: "x" }, true)[0]).toContain("major");
	});
});
