import { describe, expect, test } from "bun:test";
import { PDFDict, PDFDocument, PDFName, PDFString } from "pdf-lib";
import { loadEngineTool } from "@/lib/engines/engine-loader";
import { drawFields, lacksDrawing } from "@/lib/pdf/field-drawings";
import { appearanceMatrix, flattenPdf } from "@/lib/pdf/flatten";
import { runFlatten } from "@/lib/pdf/page-jobs";
import { seen } from "./pdf-seen";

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

/** Most programs store a drawing for "chosen" only. An empty box is part of the page. */
async function emptyBox(chosen: boolean) {
	const made = await form();
	const box = made.fields.getCheckBox("agree");
	const { dict } = box.acroField.getWidgets()[0];
	const normal = dict.lookup(PDFName.of("AP"), PDFDict).lookup(PDFName.of("N"), PDFDict);
	normal.delete(PDFName.of("Off"));
	if (chosen) box.check();
	else dict.set(PDFName.of("AS"), PDFName.of("Off"));
	return { ...made, box, normal };
}

describe("boxes without a drawing", () => {
	test("an empty box stays empty", async () => {
		const { fields, box, normal } = await emptyBox(false);
		expect(box.needsAppearancesUpdate()).toBe(true);
		expect(lacksDrawing(box)).toBe(false);
		drawFields(fields);
		expect(normal.has(PDFName.of("Off"))).toBe(false);
	});
	test("a chosen box whose drawing is missing gets one", async () => {
		const { fields, box, normal } = await emptyBox(true);
		expect(lacksDrawing(box)).toBe(false);
		normal.delete(PDFName.of("Yes"));
		expect(lacksDrawing(box)).toBe(true);
		drawFields(fields);
		expect(lacksDrawing(box)).toBe(false);
	});
});

const saved = async (pdf: PDFDocument) => new File([(await pdf.save()) as Uint8Array<ArrayBuffer>], "form.pdf");
const words = async (blob?: Blob) => (await seen(new Uint8Array(await (blob as Blob).arrayBuffer()))).flatMap(({ text }) => text.map((item) => item.text)).join(" ");

test("fields with parts inside a group can be flattened and saved", async () => {
	const { pdf, page, fields } = await form();
	const plan = fields.createRadioGroup("trip.plan");
	plan.addOptionToPage("Adult", page, { x: 20, y: 200, width: 14, height: 14 });
	plan.addOptionToPage("Child", page, { x: 60, y: 200, width: 14, height: 14 });
	plan.select("Child");
	const [output] = await runFlatten({ files: [await saved(pdf)], comments: true });
	expect(await words(output.blob)).toContain("Asha Verma");
});

test("answers of a form stay visible when pages share a sheet", async () => {
	const { pdf } = await form();
	for (const slug of ["pdf-n-up", "pdf-booklet", "pdf-resize"]) {
		const tool = await loadEngineTool("pdf", slug);
		const values = { ...Object.fromEntries((tool?.fields ?? []).map((field) => [field.name, field.default])), files: [await saved(pdf)] };
		const output = (await tool?.run?.(values)) as { blob?: Blob }[];
		expect(await words(output.find(({ blob }) => blob)?.blob), slug).toContain("Asha Verma");
	}
});
