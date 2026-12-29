import { describe, expect, test } from "bun:test";
import { PDFDocument } from "pdf-lib";
import { batesLabel, runBates } from "@/lib/pdf/page-marks";

const file = async (name: string, pages: number) => {
	const pdf = await PDFDocument.create();
	for (let i = 0; i < pages; i++) pdf.addPage();
	return new File([(await pdf.save()) as BlobPart], name);
};
const values = { prefix: "ACME-", suffix: "", start: 1, digits: 6, pages: "", position: "Bottom right", size: 10, color: "#000000" };

describe("Bates numbers", () => {
	test("zeros fill up to the minimum and never cut a longer number", () => {
		expect(batesLabel("ACME-", 1, 6, "")).toBe("ACME-000001");
		expect(batesLabel("", 1234567, 6, "-C")).toBe("1234567-C");
	});
	test("the sequence carries on from file to file", async () => {
		const [summary, a, b] = await runBates({ ...values, files: [await file("contract.pdf", 9), await file("emails.pdf", 5)] });
		expect(summary.text).toBe("contract.pdf: ACME-000001 to ACME-000009 (9 pages)\nemails.pdf: ACME-000010 to ACME-000014 (5 pages)\nNext free number: ACME-000015");
		expect([a.name, b.name]).toEqual(["contract-bates.pdf", "emails-bates.pdf"]);
	});
	test("a start value that is not a number is refused, not printed as NaN", async () => {
		await expect(runBates({ ...values, start: "abc", files: [await file("a.pdf", 1)] })).rejects.toThrow("whole number");
		await expect(runBates({ ...values, pages: "1", files: [await file("a.pdf", 1), await file("b.pdf", 1)] })).rejects.toThrow("one file at a time");
	});
});
