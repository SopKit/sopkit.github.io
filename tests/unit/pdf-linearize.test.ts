import { describe, expect, test } from "bun:test";
import { newPasswordProblem, readLinearization } from "@/lib/pdf/pdf-access";

/** A first object laid out as in ISO 32000-1, Annex F, padded to the length it claims. */
function linearizedFile(claimed: number, actual: number) {
	const head = `%PDF-1.7\n1 0 obj\n<< /Linearized 1 /L ${claimed} /H [ 687 131 ] /O 12 /E 3000 /N 30 /T ${claimed - 500} >>\nendobj\n`;
	return new TextEncoder().encode(head.padEnd(actual, " "));
}

describe("fast web view check", () => {
	test("accepts a dictionary whose /L matches the file length", () => {
		expect(readLinearization(linearizedFile(9000, 9000))).toEqual({ linearized: true, intact: true });
	});

	test("flags a file that was changed after it was linearized", () => {
		expect(readLinearization(linearizedFile(9000, 9400))).toEqual({ linearized: true, intact: false });
	});

	test("reports an ordinary PDF as not linearized", () => {
		const plain = new TextEncoder().encode("%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
		expect(readLinearization(plain)).toEqual({ linearized: false, intact: false });
	});
});

describe("new password check", () => {
	test("rejects what the encryption step would misread or cut short", () => {
		expect(newPasswordProblem("-start", "open password")).toContain("cannot start with");
		expect(newPasswordProblem("@home", "owner password")).toContain("owner password");
		// Devanagari letters take 3 bytes each in UTF-8, so 43 of them pass the 127-byte limit.
		expect(newPasswordProblem("क".repeat(43), "open password")).toContain("127 bytes");
		expect(newPasswordProblem("क".repeat(42), "open password")).toBe("");
		expect(newPasswordProblem("Tulip-93 harbor", "open password")).toBe("");
	});
});
