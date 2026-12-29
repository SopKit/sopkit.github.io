import { describe, expect, test } from "bun:test";
import { PDFDocument } from "pdf-lib";
import { addFormFields, type FormFieldPlan, planProblem } from "@/lib/pdf/form-maker";
import { awkwardPages, seen } from "./pdf-seen";

const field = (page: number, more: Partial<FormFieldPlan> = {}): FormFieldPlan => ({ kind: "text", page, name: `Name ${page}`, required: false, choices: [], x: 60, y: 90, width: 150, height: 22, ...more });

test("fields lie where they were drawn on turned and cropped pages", async () => {
	const pdf = await awkwardPages();
	await addFormFields(pdf, [1, 2, 3, 4, 5, 6].map((page) => field(page)));
	for (const page of await seen(await pdf.save())) {
		const [mark] = page.marks;
		expect(mark.kind).toBe("Widget");
		// The border of a field may take part of a point on each side.
		for (const [value, wanted] of [[mark.left, 60], [mark.top, 90], [mark.right, 210], [mark.bottom, 112]]) expect(Math.abs(value - wanted)).toBeLessThanOrEqual(1);
	}
});

test("the saved fields can be filled in again", async () => {
	const pdf = await awkwardPages();
	await addFormFields(pdf, [
		field(1, { required: true }),
		field(1, { name: "About", kind: "paragraph", y: 130, height: 60 }),
		field(1, { name: "Agree", kind: "checkbox", y: 200, width: 14, height: 14 }),
		field(1, { name: "State", kind: "dropdown", y: 230, choices: ["Bihar", "Jharkhand"] }),
	]);
	const form = (await PDFDocument.load(await pdf.save())).getForm();
	expect(form.getTextField("Name 1").isRequired()).toBe(true);
	expect(form.getTextField("About").isMultiline()).toBe(true);
	expect(form.getDropdown("State").getOptions()).toEqual(["Bihar", "Jharkhand"]);
	form.getCheckBox("Agree").check();
	expect(form.getCheckBox("Agree").isChecked()).toBe(true);
});

describe("a list that would not work is refused", () => {
	const cases: [string, FormFieldPlan[], string[], RegExp][] = [
		["nothing added", [], [], /at least one field/],
		["no name", [field(3, { name: " " })], [], /page 3 has no name/],
		["the same name twice", [field(1), field(1)], [], /same answer/],
		["a name the file already uses", [field(1)], ["Name 1"], /Two fields/],
		["a dropdown without choices", [field(1, { kind: "dropdown" })], [], /no choices/],
		["a dot in the name", [field(1, { name: "a.b" })], [], /dot/],
	];
	for (const [label, fields, taken, message] of cases) test(label, () => expect(planProblem(fields, taken)).toMatch(message));
	test("a good list passes", () => expect(planProblem([field(1), field(2)])).toBe(""));
});
