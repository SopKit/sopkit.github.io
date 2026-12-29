import { describe, expect, test } from "bun:test";
import { degrees, PDFDocument, PDFName, PDFString } from "pdf-lib";
import { setFieldValues } from "@/lib/engines/pdf-forms";
import { readForm } from "@/lib/pdf/form-boxes";

const TEXT = "Flat 4, Lake View Apartments, 12 Station Road, near the old water tower, Ranchi, Jharkhand 834001";

async function sample() {
	const pdf = await PDFDocument.create();
	const page = pdf.addPage([400, 600]);
	page.setCropBox(0, 100, 400, 500);
	page.setRotation(degrees(90));
	const form = pdf.getForm();
	const name = form.createTextField("p1.name");
	name.addToPage(page, { x: 40, y: 200, width: 100, height: 20, borderWidth: 0 });
	name.acroField.dict.set(PDFName.of("TU"), PDFString.of("Full name"));
	const address = form.createTextField("address");
	address.enableMultiline();
	address.addToPage(page, { x: 40, y: 300, width: 200, height: 60 });
	const plan = form.createRadioGroup("plan");
	plan.addOptionToPage("Adult", page, { x: 40, y: 400, width: 10, height: 10 });
	plan.addOptionToPage("Child", page, { x: 80, y: 400, width: 10, height: 10 });
	const pin = form.createTextField("pin");
	pin.setMaxLength(6);
	pin.addToPage(page, { x: 200, y: 400, width: 80, height: 20 });
	return pdf;
}

describe("form fields", () => {
	test("sit where the reader sees them on a turned and cropped page", async () => {
		const fields = readForm(await sample());
		expect(fields.map(({ name, label, type }) => [name, label, type])).toEqual([["p1.name", "Full name", "Text"], ["address", "address", "Text"], ["plan", "plan", "Radio group"], ["pin", "pin", "Text"]]);
		// Displayed page: 500 wide, 400 high. Turned right, so the page's bottom left is the top left.
		const [box] = fields[0].boxes;
		expect([box.left, box.top, box.width, box.height].map((n) => Math.round(n * 10) / 10)).toEqual([20, 10, 4, 25]);
		expect(fields[2].boxes.map(({ option }) => option)).toEqual(["Adult", "Child"]);
	});

	test("a long answer in a box of several lines is made to fit", async () => {
		const pdf = await sample();
		setFieldValues(pdf.getForm(), { address: TEXT, plan: "Child" });
		const again = await PDFDocument.load(await pdf.save());
		const look = again.getForm().getTextField("address").acroField.getDefaultAppearance() ?? "";
		const size = Number(/([\d.]+) Tf/.exec(look)?.[1]);
		expect(size).toBeGreaterThanOrEqual(8);
		expect(size).toBeLessThanOrEqual(12);
		expect(again.getForm().getRadioGroup("plan").getSelected()).toBe("Child");
	});

	test("letters the form font lacks and answers that are too long are refused by the field's own title", async () => {
		const form = (await sample()).getForm();
		expect(() => setFieldValues(form, { "p1.name": "आशा" })).toThrow('The field "Full name" has letters the built-in PDF form font cannot write: आ शा.');
		expect(() => setFieldValues(form, { pin: "8340012" })).toThrow("takes at most 6 characters");
	});

	test("a PDF without a form says so", async () => {
		const pdf = await PDFDocument.create();
		pdf.addPage();
		expect(() => readForm(pdf)).toThrow("This PDF has no form fields.");
	});
});
