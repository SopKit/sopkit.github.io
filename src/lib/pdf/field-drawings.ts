import { type PDFFont, PDFCheckBox, PDFDict, type PDFField, type PDFForm, PDFRadioGroup } from "pdf-lib";

/**
 * Whether a form field must be drawn before it shows its value. Most programs
 * store no drawing for an empty check box or radio button, which is correct:
 * the box is part of the page. pdf-lib takes that for a missing drawing and
 * would paint its own circle into every empty box, so only a chosen one counts.
 */
export function lacksDrawing(field: PDFField): boolean {
	if (!(field instanceof PDFCheckBox || field instanceof PDFRadioGroup)) return (field as PDFField & { needsAppearancesUpdate?: () => boolean }).needsAppearancesUpdate?.() ?? false;
	return field.acroField.getWidgets().some((widget) => {
		const state = widget.getAppearanceState();
		if (!state || state.decodeText() === "Off") return false;
		const normal = widget.getAppearances()?.normal;
		return !(normal instanceof PDFDict && normal.has(state));
	});
}

/** Draws the fields that need it. Used in place of pdf-lib's own form.updateFieldAppearances(). */
export function drawFields(form: PDFForm, font: PDFFont = form.getDefaultFont()) {
	for (const field of form.getFields()) {
		if (lacksDrawing(field)) (field as PDFField & { defaultUpdateAppearances: (font: PDFFont) => void }).defaultUpdateAppearances(font);
	}
}
