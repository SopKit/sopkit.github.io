import { describe, expect, test } from "bun:test";
import { checkIfsc } from "@/lib/utilities/ifsc";

describe("IFSC format", () => {
	test("spaces, dashes and small letters", () => expect(checkIfsc("sbin 0000-001")).toMatchObject({ code: "SBIN0000001", valid: true, bankName: "State Bank of India", branch: "000001" }));
	test("a code that is too long is not cut", () => expect(checkIfsc("SBIN00000012").valid).toBe(false));
	test("letter O in fifth place", () => expect(checkIfsc("HDFCO001234").suggestion).toBe("HDFC0001234"));
	test("merged bank", () => expect(checkIfsc("SYNB0001234").merged?.now).toBe("Canara Bank"));
	test("unknown bank passes on format only", () => expect(checkIfsc("ZZZZ0ABC123")).toMatchObject({ valid: true, bankName: null }));
});
