import { describe, expect, it } from "bun:test";
import { applyUmask, modeWarnings, parseMode, toClauses, toOctal, toSymbolic } from "@/lib/dev/chmod";

describe("chmod modes", () => {
	it("converts the usual modes both ways", () => {
		const pairs: [string, string][] = [["755", "rwxr-xr-x"], ["644", "rw-r--r--"], ["600", "rw-------"], ["777", "rwxrwxrwx"], ["000", "---------"], ["640", "rw-r-----"]];
		for (const [octal, letters] of pairs) {
			expect(toSymbolic(parseMode(octal))).toBe(letters);
			expect(toOctal(parseMode(letters))).toBe(octal);
		}
	});
	it("shows special bits the way ls does", () => {
		// /usr/bin/passwd is 4755, /tmp is 1777, a shared directory is often 2775.
		expect(toSymbolic(0o4755)).toBe("rwsr-xr-x");
		expect(toSymbolic(0o1777)).toBe("rwxrwxrwt");
		expect(toSymbolic(0o2775)).toBe("rwxrwsr-x");
		expect(toSymbolic(0o4644)).toBe("rwSr--r--");
		expect(toOctal(parseMode("drwxrwxrwt"))).toBe("1777");
		expect(toOctal(parseMode("-rwsr-xr-x."))).toBe("4755");
	});
	it("accepts a leading zero", () => {
		expect(parseMode("0755")).toBe(0o755);
		expect(parseMode("04755")).toBe(0o4755);
		expect(parseMode("0o644")).toBe(0o644);
	});
	it("writes chmod clauses", () => {
		expect(toClauses(0o755)).toBe("u=rwx,g=rx,o=rx");
		expect(toClauses(0o2770)).toBe("u=rwx,g=rwxs,o=");
	});
	it("applies a umask as the kernel does", () => {
		expect(applyUmask(0o022)).toEqual({ file: 0o644, directory: 0o755 });
		expect(applyUmask(0o027)).toEqual({ file: 0o640, directory: 0o750 });
		// 666 - 033 would be 633; clearing bits gives 644.
		expect(applyUmask(0o033)).toEqual({ file: 0o644, directory: 0o744 });
	});
	it("rejects impossible input and warns about 777", () => {
		expect(() => parseMode("788")).toThrow("8 and 9");
		expect(() => parseMode("75")).toThrow("three digits");
		expect(() => parseMode("rwxrwx")).toThrow("nine characters");
		expect(modeWarnings(0o777)[0]).toContain("Every account");
		expect(modeWarnings(0o1777)).toEqual([]);
	});
});
