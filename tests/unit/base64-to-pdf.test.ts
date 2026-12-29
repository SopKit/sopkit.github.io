import { describe, expect, test } from "bun:test";
import { base64ToPdf, decodeBase64, describeData, extractBase64, pdfFileName, pdfFromBytes } from "../../src/lib/pdf/base64-pdf";

const PDF = "%PDF-1.4\n1 0 obj\n<</Type/Catalog>>\nendobj\ntrailer\n<<>>\n%%EOF\n";
const encoded = Buffer.from(PDF).toString("base64");
const read = (input: string) => Buffer.from(decodeBase64(extractBase64(input))).toString();

describe("base64-to-pdf", () => {
	test("finds the Base64 in the forms people paste", () => {
		const forms = [
			encoded,
			encoded.replace(/=+$/, ""),
			`data:application/pdf;base64,${encoded}`,
			`data:application/pdf;filename=a.pdf;base64,${encoded}`,
			`"${encoded}"`,
			`{"name":"a.pdf","content":"${encoded}"}`,
			`<iframe src="data:application/pdf;base64,${encoded}"></iframe>`,
			`-----BEGIN PDF-----\n${encoded}\n-----END PDF-----`,
			(encoded.match(/.{1,20}/g) ?? []).join("\r\n"),
			`"${(encoded.match(/.{1,20}/g) ?? []).join("\\r\\n")}"`,
			encoded.replace(/\+/g, "-").replace(/\//g, "_"),
			encoded.replace(/=/g, "%3D").replace(/\+/g, "%2B"),
		];
		for (const form of forms) expect(read(form)).toBe(PDF);
	});

	test("says what is wrong with the text", () => {
		expect(() => extractBase64("  ")).toThrow("Paste Base64 text");
		expect(() => extractBase64("hello, world")).toThrow('it contains ","');
		expect(() => extractBase64("%PDF-1.7 abc")).toThrow("already a PDF");
		expect(() => extractBase64("data:application/pdf,abc")).toThrow("not Base64");
		expect(() => extractBase64("JVBER")).toThrow("cut off");
		expect(() => extractBase64("QUJD=QUJD")).toThrow("more text after the = signs");
	});

	test("names data that is not a PDF", () => {
		expect(describeData(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 13, 10]))).toBe("a PNG picture");
		expect(describeData(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("a JPEG picture");
		expect(describeData(new TextEncoder().encode("JVBERi0xLjQ="))).toContain("encoded twice");
		expect(describeData(new TextEncoder().encode("<!DOCTYPE html><p>Login"))).toContain("web page");
		expect(() => pdfFromBytes(new TextEncoder().encode("hello"))).toThrow("plain text");
	});

	test("rejects a PDF without its end and drops bytes before its start", () => {
		expect(() => pdfFromBytes(new TextEncoder().encode(PDF.slice(0, 30)))).toThrow("cut off");
		expect(new TextDecoder().decode(pdfFromBytes(new TextEncoder().encode(`junk\n${PDF}`)))).toBe(PDF);
	});

	test("builds a safe file name", () => {
		expect(pdfFileName("", undefined)).toBe("decoded.pdf");
		expect(pdfFileName("a/b:c", undefined)).toBe("a_b_c.pdf");
		expect(pdfFileName("", "invoice.pdf.b64")).toBe("invoice.pdf");
		expect(pdfFileName("report.PDF", "x.txt")).toBe("report.PDF");
	});

	test("reports pages, passwords and damage", async () => {
		expect((await base64ToPdf(encoded, "a.pdf", async () => ({ numPages: 3 }))).text).toBe(`3 pages, 0.1 KB (${PDF.length} bytes). The PDF opens without errors.`);
		const locked = await base64ToPdf(encoded, "a.pdf", async () => Promise.reject(Object.assign(new Error("x"), { name: "PasswordException" })));
		expect(locked.text).toContain("needs a password");
		expect(base64ToPdf(encoded, "a.pdf", async () => Promise.reject(new Error("bad")))).rejects.toThrow("Copy the Base64 text again");
	});
});
