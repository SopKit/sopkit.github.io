import { PDFDict, type PDFDocument, PDFRadioGroup } from "pdf-lib";
import { fieldTitle, getAcroForm, listFields } from "@/lib/engines/pdf-forms";
import { PdfFileError } from "./open-pdf";
import { displaySize, turnOf, visibleBox } from "./page-stamps";

/** The fields of a PDF form and where each one sits on the page as the reader sees it. */

export type FieldType = "Text" | "Checkbox" | "Radio group" | "Dropdown" | "Option list" | "Unsupported field";
export type FieldValue = string | boolean | string[] | null;

export interface FormBox {
	/** 0-based page. */
	page: number;
	/** Percent of the displayed page, from the top left corner. */
	left: number;
	top: number;
	width: number;
	height: number;
	/** The choice this button stands for, in a radio group. */
	option?: string;
}

export interface FormFieldInfo {
	name: string;
	/** What the form calls the field for readers; the raw name when it has no such text. */
	label: string;
	type: FieldType;
	required: boolean;
	readOnly: boolean;
	value: FieldValue;
	choices: string[];
	multiline: boolean;
	multiselect: boolean;
	editable: boolean;
	maxLength?: number;
	boxes: FormBox[];
}

const round = (value: number) => Math.round(value * 1000) / 1000;

export function readForm(pdf: PDFDocument): FormFieldInfo[] {
	const form = getAcroForm(pdf);
	const fields = form.getFields();
	if (!fields.length) throw new PdfFileError("This PDF has no form fields. To write on it anyway, open it in the PDF Editor.");
	const pageOf = new Map<PDFDict, number>();
	pdf.getPages().forEach((page, index) => {
		const annotations = page.node.Annots();
		for (let i = 0; i < (annotations?.size() ?? 0); i++) {
			const annotation = annotations?.lookup(i);
			if (annotation instanceof PDFDict) pageOf.set(annotation, index);
		}
	});
	const details = listFields(form) as (Partial<Omit<FormFieldInfo, "value">> & { value?: FieldValue })[];
	return fields.map((field, index) => {
		const info = details[index];
		const options = field instanceof PDFRadioGroup ? field.getOptions() : [];
		const boxes: FormBox[] = [];
		field.acroField.getWidgets().forEach((widget, place) => {
			const page = pageOf.get(widget.dict);
			// Bit 2 of the flags hides a field from the reader.
			if (page === undefined || widget.getFlags() & 2) return;
			const sheet = pdf.getPage(page);
			const visible = visibleBox(sheet);
			const turn = turnOf(sheet);
			const shown = displaySize(visible, turn);
			const { x, y, width, height } = widget.getRectangle();
			const corners = [
				[x, y],
				[x + width, y + height],
			].map(([px, py]) => {
				const [dx, dy] = [px - visible.x, py - visible.y];
				if (turn === 90) return [dy, dx];
				if (turn === 180) return [visible.width - dx, dy];
				if (turn === 270) return [visible.height - dy, visible.width - dx];
				return [dx, visible.height - dy];
			});
			const left = Math.min(corners[0][0], corners[1][0]);
			const top = Math.min(corners[0][1], corners[1][1]);
			boxes.push({
				page,
				left: round((left / shown.width) * 100),
				top: round((top / shown.height) * 100),
				width: round((Math.abs(corners[0][0] - corners[1][0]) / shown.width) * 100),
				height: round((Math.abs(corners[0][1] - corners[1][1]) / shown.height) * 100),
				...(field instanceof PDFRadioGroup ? { option: options[place] } : {}),
			});
		});
		return {
			name: field.getName(),
			label: fieldTitle(field),
			type: info.type as FieldType,
			required: Boolean(info.required),
			readOnly: Boolean(info.readOnly),
			value: info.value ?? null,
			choices: [...new Set(info.choices ?? [])],
			multiline: Boolean(info.multiline),
			multiselect: Boolean(info.multiselect),
			editable: Boolean(info.editable),
			maxLength: info.maxLength,
			boxes,
		};
	});
}
