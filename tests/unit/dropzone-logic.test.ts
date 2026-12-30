import { describe, expect, test } from "bun:test";
import { compactTitle, refusedText, sortByKind, takesOnlyPdf, touchSubtitle, touchTitle } from "@/components/tools/shared/design-system/dropzone-logic";
import { runLabel } from "@/components/tools/shared/engine-workspace-logic";

const file = (name: string, type = "") => new File(["x"], name, { type });

describe("file box wording", () => {
	test("phones are asked to choose, not to drop or click", () => {
		expect(touchTitle("Drop a PDF here or click to choose")).toBe("Choose a PDF");
		expect(touchTitle("Drop PDF files here or click to choose")).toBe("Choose PDF files");
		expect(touchTitle("Choose or drop an image")).toBe("Choose an image");
		expect(touchTitle("Add more files")).toBe("Add more files");
		expect(touchSubtitle("One PDF, also one with a password")).toBe("One PDF, also one with a password");
	});
	test("the small box offers another file, unless the tool set its own title", () => {
		expect(compactTitle("Drop a PDF here", "Drop a PDF here", false)).toBe("Choose another file");
		expect(compactTitle("Drop PDFs here", "Drop PDFs here", true)).toBe("Add more files");
		expect(compactTitle("Add more PDF files", "Drop PDF files here", true)).toBe("Add more PDF files");
	});
});

describe("dropped files", () => {
	test("only a box for PDFs alone opens locked files", () => {
		expect(takesOnlyPdf(".pdf,application/pdf")).toBe(true);
		expect(takesOnlyPdf(".pdf,image/*")).toBe(false);
		expect(takesOnlyPdf("")).toBe(false);
	});
	test("a file of another kind is refused with a reason", () => {
		const { usable, refused } = sortByKind([file("a.pdf", "application/pdf"), file("b.png", "image/png")], ".pdf,application/pdf");
		expect(usable.map(({ name }) => name)).toEqual(["a.pdf"]);
		expect(refusedText(refused, ".pdf,application/pdf")).toBe('"b.png" is another kind of file. This tool takes PDF.');
	});
	test("unknown types and text tools are left for the tool to judge", () => {
		expect(sortByKind([file("scan")], "application/pdf").usable).toHaveLength(1);
		expect(sortByKind([file("data.weird", "x/y")], ".csv,text/csv").usable).toHaveLength(1);
		expect(sortByKind([file("a.tiff", "image/tiff")], "image/png").usable).toHaveLength(1);
	});
});

test("run buttons say what will happen", () => {
	expect(runLabel("Unlock PDF", "PDF Unlocker")).toBe("Unlock PDF");
	expect(runLabel(undefined, "CSS Minifier")).toBe("Minify CSS");
	expect(runLabel(undefined, "JSON to CSV Converter").startsWith("Convert")).toBe(true);
	expect(runLabel(undefined, "Loan Calculator")).toBe("Calculate");
	expect(runLabel(undefined, "Something Odd")).toBe("Show result");
	// Like every other button: a capital only at the start and in names.
	expect(runLabel(undefined, "Reverse PDF Pages")).toBe("Reverse PDF pages");
	expect(runLabel(undefined, "CSV to GeoJSON Points")).toBe("Convert to GeoJSON points");
	expect(runLabel(undefined, "HTML to Markdown Table")).toBe("Convert to Markdown table");
});
