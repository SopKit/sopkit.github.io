import { describe, expect, test } from "bun:test";
import { PDFDict, PDFDocument, PDFName, PDFString } from "pdf-lib";
import { appearanceMatrix, flattenPdf } from "@/lib/pdf/flatten";

const map = (m: number[], x: number, y: number) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

describe("fitting an appearance to its rectangle", () => {
	test("plain scaling and moving", () => {
		const m = appearanceMatrix([0, 0, 100, 20], [1, 0, 0, 1, 0, 0], [60, 700, 260, 740]) as number[];
		expect(map(m, 0, 0)).toEqual([60, 700]);
		expect(map(m, 100, 20)).toEqual([260, 740]);
	});
	test("a drawing turned by its own matrix still fills the rectangle", () => {
		// 90 degrees: BBox 100 x 20 becomes 20 wide and 100 high, from x = -20 to 0.
		const m = appearanceMatrix([0, 0, 100, 20], [0, 1, -1, 0, 0, 0], [10, 10, 30, 110]) as number[];
		expect(map(m, -20, 0)).toEqual([10, 10]);
		expect(map(m, 0, 100)).toEqual([30, 110]);
	});
	test("an empty rectangle draws nothing", () => {
		expect(appearanceMatrix([0, 0, 10, 10], [1, 0, 0, 1, 0, 0], [5, 5, 5, 5])).toBeNull();
	});
});

async function form() {
	const pdf = await PDFDocument.create();
	const page = pdf.addPage([400, 400]);
	const fields = pdf.getForm();
	const name = fields.createTextField("name");
	name.setText("Asha Verma");
	name.addToPage(page, { x: 20, y: 300, width: 200, height: 24 });
	const agree = fields.createCheckBox("agree");
	agree.addToPage(page, { x: 20, y: 260, width: 16, height: 16 });
	agree.check();
	return { pdf, page, fields };
}

describe("flattening", () => {
	test("fields disappear from the form and links stay", async () => {
		const { pdf, page } = await form();
		page.node.addAnnot(pdf.context.register(pdf.context.obj({ Type: "Annot", Subtype: "Link", Rect: [0, 0, 10, 10] })));
		expect(flattenPdf(pdf)).toMatchObject({ fields: 2, comments: 0, kept: 0, pages: 1 });
		const again = await PDFDocument.load(await pdf.save());
		expect(again.catalog.lookupMaybe(PDFName.of("AcroForm"), PDFDict)).toBeUndefined();
		expect(again.getPage(0).node.Annots()?.size()).toBe(1);
	});
	test("a signature box without a picture does not stop the job", async () => {
		const { pdf, page, fields } = await form();
		const box = pdf.context.register(pdf.context.obj({ Type: "Annot", Subtype: "Widget", FT: "Sig", T: PDFString.of("sign"), Rect: [20, 20, 120, 60] }));
		page.node.addAnnot(box);
		fields.acroForm.addField(box);
		expect(flattenPdf(pdf).fields).toBe(3);
	});
	test("comments can be left alone", async () => {
		const { pdf, page } = await form();
		const look = pdf.context.register(pdf.context.stream("1 1 0 rg 0 0 50 10 re f", { Type: "XObject", Subtype: "Form", BBox: [0, 0, 50, 10] }));
		page.node.addAnnot(pdf.context.register(pdf.context.obj({ Type: "Annot", Subtype: "Highlight", Rect: [20, 200, 70, 210], AP: { N: look } })));
		expect(flattenPdf(pdf, { comments: false })).toMatchObject({ fields: 2, comments: 0, kept: 1 });
		expect(flattenPdf(pdf, { comments: true })).toMatchObject({ fields: 0, comments: 1, kept: 0 });
	});
});
