import { describe, expect, test } from "bun:test";
import { BIO_EXAMPLE, bioHtml, extraLines, readDraft, type BioData } from "@/lib/business/biodata";

const data: BioData = { mode: "marriage", theme: "maroon", motto: "", photo: "", values: { name: "Asha <Rao>", dob: "1998-02-28" }, hidden: [] };

describe("bio-data-maker", () => {
	test("empty fields and sections are left out and typed text is escaped", () => {
		const html = bioHtml(data);
		expect(html).toContain("Asha &lt;Rao&gt;");
		expect(html).toContain("<dt>Date of birth</dt><dd>28 February 1998</dd>");
		for (const absent of ["Horoscope", "Family", "Blood group", "N/A", "motto\""]) expect(html).not.toContain(absent);
	});
	test("a switched-off section stays out", () => {
		const full = { ...data, values: BIO_EXAMPLE };
		expect(bioHtml(full)).toContain("Nakshatra");
		expect(bioHtml({ ...full, hidden: ["horoscope"] })).not.toContain("Nakshatra");
	});
	test("job page has a declaration and signature, not a horoscope", () => {
		const html = bioHtml({ ...data, mode: "job", motto: "Om", values: { ...BIO_EXAMPLE, date: "2027-01-05" } });
		expect(html).toContain("Signature");
		expect(html).toContain("Date: 5 January 2027");
		for (const absent of ["Nakshatra", "Om</p>"]) expect(html).not.toContain(absent);
	});
	test("other details split at the first colon", () => {
		expect(extraLines("Hobbies: chess, 7:30 am runs\n\nWilling to move")).toEqual([
			{ label: "Hobbies", value: "chess, 7:30 am runs" },
			{ label: "", value: "Willing to move" },
		]);
	});
	test("drafts round-trip and other files are refused; a picture must be a data address", () => {
		expect(readDraft(JSON.stringify(data))).toEqual(data);
		expect(() => readDraft("hello")).toThrow("not a saved biodata");
		expect(() => readDraft('{"a":1}')).toThrow("not a saved biodata");
		expect(bioHtml({ ...data, photo: 'https://example.com/a.png" onerror="x' })).not.toContain("<img");
	});
});
