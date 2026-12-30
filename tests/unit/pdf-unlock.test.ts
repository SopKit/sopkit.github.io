import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import { isOpenedCopy, mentionsEncryption, openLockedPdf } from "@/lib/pdf/unlock";

const plain = new File(["%PDF-1.4 1 0 obj << /Type /Catalog >>"], "plain.pdf");
const locked = new File(["%PDF-1.4 trailer << /Encrypt 5 0 R >>"], "locked.pdf");
const answers = (password: string) => async (_: Blob, args: string[]) => {
	if (args[0] !== `--password=${password}`) throw new Error("PDF command exited with status 2. this.program: /input.pdf: invalid password");
	return new TextEncoder().encode("%PDF-1.4 open");
};

describe("opening locked PDFs", () => {
	test("a file without encryption is not touched", async () => {
		expect(mentionsEncryption(new TextEncoder().encode("/Encryp /Encrypt"))).toBe(true);
		const door = await openLockedPdf(plain, "", () => Promise.reject(new Error("must not run")));
		expect(door).toEqual({ state: "open", file: plain });
	});
	test("a file with limits only opens by itself", async () => {
		const door = await openLockedPdf(locked, "", answers(""));
		expect(door).toMatchObject({ state: "opened", withPassword: false });
		expect(door.state === "opened" && isOpenedCopy(door.file)).toBe(true);
		expect(isOpenedCopy(locked)).toBe(false);
	});
	test("a missing and a wrong password are told apart", async () => {
		expect(await openLockedPdf(locked, "", answers("abc"))).toEqual({ state: "locked", wrong: false });
		expect(await openLockedPdf(locked, "ABC", answers("abc"))).toEqual({ state: "locked", wrong: true });
		expect(await openLockedPdf(locked, "abc", answers("abc"))).toMatchObject({ state: "opened", withPassword: true });
	});
	test("other failures leave the file to the tool", async () => {
		const door = await openLockedPdf(locked, "", () => Promise.reject(new Error("PDF command exited with status 2. unsupported encryption filter")));
		expect(door).toEqual({ state: "unknown", file: locked });
	});
	// qpdf-wasm ignores print and printErr. Without the console its reasons are lost, and nobody is ever asked for a password.
	test("the worker reads the reasons of qpdf from the console", () => {
		const source = fs.readFileSync(path.resolve(import.meta.dir, "../../src/lib/pdf/qpdf.ts"), "utf8");
		expect(source).toMatch(/self\.console\[name\] = \(\.\.\.parts\) => logs\.push/);
		expect(source.indexOf("self.console[name]")).toBeLessThan(source.indexOf("importScripts("));
	});
});
