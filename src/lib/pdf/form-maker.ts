import { degrees, type PDFDocument, PDFHexString, PDFName, type PDFPage, rgb, StandardFonts } from "pdf-lib";
import { drawFields } from "./field-drawings";
import { PdfFileError } from "./open-pdf";
import { assertPrintable, displaySize, toPagePoint, turnOf, visibleBox } from "./page-stamps";
import type { PlacedBox } from "./place-on-page";

/** Puts fillable fields on pages. Positions are points from the top left corner of the page as the reader sees it. */

export type FormFieldKind = "text" | "paragraph" | "checkbox" | "dropdown";

export interface FormFieldPlan extends PlacedBox {
	kind: FormFieldKind;
	/** 1-based. */
	page: number;
	name: string;
	required: boolean;
	/** For a dropdown. */
	choices: string[];
}

/** Says what is wrong with the list, or returns an empty string. */
export function planProblem(fields: FormFieldPlan[], taken: string[] = []): string {
	if (!fields.length) return "Add at least one field to the page first.";
	const names = new Set(taken);
	for (const { name, kind, page, choices } of fields) {
		if (!name.trim()) return `A field on page ${page} has no name. Give every field a name.`;
		if (name.includes(".")) return `The name "${name}" has a dot in it. PDF forms use dots to group fields, so leave it out.`;
		if (names.has(name.trim())) return `Two fields are called "${name.trim()}". They would always show the same answer, so give one of them another name.`;
		names.add(name.trim());
		if (kind === "dropdown" && !choices.length) return `The dropdown "${name}" has no choices. Write one choice per line.`;
		if (new Set(choices).size !== choices.length) return `The dropdown "${name}" lists the same choice twice.`;
	}
	return "";
}

function spot(page: PDFPage, { x, y, width, height }: PlacedBox) {
	const box = visibleBox(page);
	const turn = turnOf(page);
	const shown = displaySize(box, turn);
	// pdf-lib turns the field around its lower left corner.
	return { ...toPagePoint(box, turn, x, shown.height - y - height), width, height, rotate: degrees(turn) };
}

export async function addFormFields(pdf: PDFDocument, fields: FormFieldPlan[]): Promise<void> {
	if (pdf.catalog.getAcroForm()?.dict.has(PDFName.of("XFA"))) throw new PdfFileError("This PDF holds an XFA form made with Adobe LiveCycle. New fields cannot be added to that kind of form.");
	const form = pdf.getForm();
	const problem = planProblem(
		fields,
		form.getFields().map((field) => field.getName()),
	);
	if (problem) throw new PdfFileError(problem);
	const font = await pdf.embedFont(StandardFonts.Helvetica);
	const line = { borderWidth: 0.75, borderColor: rgb(0.45, 0.45, 0.5), backgroundColor: rgb(1, 1, 1), textColor: rgb(0.07, 0.07, 0.07), font };
	for (const plan of fields) {
		const page = pdf.getPage(plan.page - 1);
		const name = plan.name.trim();
		const place = { ...spot(page, plan), ...line };
		if (plan.kind === "checkbox") {
			const box = form.createCheckBox(name);
			box.addToPage(page, place);
			if (plan.required) box.enableRequired();
		} else if (plan.kind === "dropdown") {
			for (const choice of plan.choices) assertPrintable(font, choice, `A choice of "${name}"`);
			const list = form.createDropdown(name);
			list.addOptions(plan.choices);
			list.addToPage(page, place);
			list.setFontSize(Math.min(11, plan.height * 0.6));
			if (plan.required) list.enableRequired();
		} else {
			const text = form.createTextField(name);
			if (plan.kind === "paragraph") text.enableMultiline();
			text.addToPage(page, place);
			text.setFontSize(plan.kind === "paragraph" ? 11 : Math.min(11, plan.height * 0.7));
			if (plan.required) text.enableRequired();
		}
		// Shown when the pointer rests on the field, and read out by screen readers.
		form.getField(name).acroField.dict.set(PDFName.of("TU"), PDFHexString.fromText(name));
	}
	drawFields(form, font);
}
