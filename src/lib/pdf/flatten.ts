import {
	concatTransformationMatrix,
	drawObject,
	PDFArray,
	PDFCheckBox,
	PDFDict,
	type PDFDocument,
	PDFDropdown,
	PDFName,
	PDFNumber,
	PDFOptionList,
	type PDFPage,
	PDFRadioGroup,
	PDFRef,
	PDFStream,
	PDFTextField,
	popGraphicsState,
	pushGraphicsState,
	setGraphicsState,
} from "pdf-lib";
import { lacksDrawing } from "./field-drawings";
import { PdfFileError } from "./open-pdf";

/**
 * Turns form fields, and optionally drawn comments, into ordinary page content.
 *
 * Every field and most comments carry an "appearance": a small drawing of how
 * they look. Flattening paints that drawing onto the page at the same place and
 * removes the live object, following the algorithm in ISO 32000-1, 12.5.5. It
 * is done here instead of with pdf-lib's own form.flatten(), which stops on a
 * signature field without a drawing and leaves dead references behind.
 */

const N = PDFName.of;

/** Comment types that are only a drawing. Sticky notes and attached files keep content a drawing cannot hold. */
const MARKUP = new Set(["Highlight", "Underline", "StrikeOut", "Squiggly", "FreeText", "Ink", "Line", "Square", "Circle", "Polygon", "PolyLine", "Stamp", "Caret", "Redact"]);

export interface FlattenReport {
	/** Fields removed from the form, by kind. */
	fields: number;
	comments: number;
	/** Sticky notes, attached files and similar that were left alone. */
	kept: number;
	signed: boolean;
	pages: number;
}

const nameText = (value: unknown) => (value instanceof PDFName ? value.decodeText() : "");

function numbers(array: PDFArray | undefined, count: number): number[] | null {
	if (!array || array.size() < count) return null;
	const out: number[] = [];
	for (let i = 0; i < count; i++) {
		const item = array.lookup(i);
		if (!(item instanceof PDFNumber)) return null;
		out.push(item.asNumber());
	}
	return out;
}

/** The matrix that fits an appearance (BBox through Matrix) onto the annotation rectangle. */
export function appearanceMatrix(bbox: number[], matrix: number[], rect: number[]): [number, number, number, number, number, number] | null {
	const [a, b, c, d, e, f] = matrix;
	const corners = [[bbox[0], bbox[1]], [bbox[2], bbox[1]], [bbox[0], bbox[3]], [bbox[2], bbox[3]]].map(([x, y]) => [a * x + c * y + e, b * x + d * y + f]);
	const xs = corners.map((p) => p[0]);
	const ys = corners.map((p) => p[1]);
	const left = Math.min(...xs);
	const bottom = Math.min(...ys);
	const width = Math.max(...xs) - left;
	const height = Math.max(...ys) - bottom;
	const toLeft = Math.min(rect[0], rect[2]);
	const toBottom = Math.min(rect[1], rect[3]);
	const toWidth = Math.abs(rect[2] - rect[0]);
	const toHeight = Math.abs(rect[3] - rect[1]);
	if (!(width > 0) || !(height > 0) || !(toWidth > 0) || !(toHeight > 0)) return null;
	const sx = toWidth / width;
	const sy = toHeight / height;
	return [sx, 0, 0, sy, toLeft - left * sx, toBottom - bottom * sy];
}

/** The normal appearance to paint, taking the on/off state of check boxes and radio buttons into account. */
function normalAppearance(annotation: PDFDict): { stream: PDFStream; ref: PDFRef | null } | null {
	const states = annotation.lookup(N("AP"));
	if (!(states instanceof PDFDict)) return null;
	let holder = states;
	let key = N("N");
	const normal = states.lookup(key);
	if (normal instanceof PDFDict) {
		const state = annotation.lookup(N("AS"));
		if (!(state instanceof PDFName)) return null;
		holder = normal;
		key = state;
	}
	const stream = holder.lookup(key);
	if (!(stream instanceof PDFStream)) return null;
	const raw = holder.get(key);
	return { stream, ref: raw instanceof PDFRef ? raw : null };
}

function paint(pdf: PDFDocument, page: PDFPage, annotation: PDFDict, multiply: boolean): boolean {
	const look = normalAppearance(annotation);
	const rect = numbers(annotation.lookupMaybe(N("Rect"), PDFArray), 4);
	if (!look || !rect) return false;
	const { dict } = look.stream;
	const bbox = numbers(dict.lookupMaybe(N("BBox"), PDFArray), 4);
	if (!bbox) return false;
	const matrix = numbers(dict.lookupMaybe(N("Matrix"), PDFArray), 6) ?? [1, 0, 0, 1, 0, 0];
	const placed = appearanceMatrix(bbox, matrix, rect);
	if (!placed) return false;
	// Some writers leave these out of appearance streams; page content needs them.
	dict.set(N("Type"), N("XObject"));
	dict.set(N("Subtype"), N("Form"));
	const ref = look.ref ?? pdf.context.register(look.stream);
	const key = page.node.newXObject("Flat", ref);
	const operators = [pushGraphicsState()];
	if (multiply) operators.push(setGraphicsState(page.node.newExtGState("FlatMultiply", pdf.context.obj({ Type: "ExtGState", BM: "Multiply" }))));
	operators.push(concatTransformationMatrix(...placed), drawObject(key), popGraphicsState());
	page.pushOperators(...operators);
	return true;
}

/** Draws fields that hold a value but have no picture of it yet. */
function drawMissingAppearances(pdf: PDFDocument, acroForm: PDFDict) {
	const form = pdf.getForm();
	// The file asks the viewer to redraw every field, so stored drawings may be out of date.
	const redraw = String(acroForm.lookup(N("NeedAppearances")) ?? "") === "true";
	const font = form.getDefaultFont();
	for (const field of form.getFields()) {
		const text = field instanceof PDFTextField ? (field.getText() ?? "") : field instanceof PDFDropdown || field instanceof PDFOptionList ? field.getSelected().join(" ") : "";
		try {
			const typed = field instanceof PDFTextField || field instanceof PDFDropdown || field instanceof PDFOptionList;
			if ((typed && redraw && text) || ((typed || field instanceof PDFCheckBox || field instanceof PDFRadioGroup) && lacksDrawing(field))) {
				field.defaultUpdateAppearances(font);
			}
		} catch {
			if (!text) continue;
			// Without a drawing the value would silently vanish from the page.
			if (field.acroField.getWidgets().some((widget) => !normalAppearance(widget.dict))) {
				throw new PdfFileError(
					`The field "${field.getName()}" holds text that cannot be drawn with the built-in PDF font (for example Hindi, Arabic or Chinese letters). Open the form in your PDF reader and use Print, then "Save as PDF", to flatten it instead.`,
				);
			}
		}
	}
}

export function flattenPdf(pdf: PDFDocument, { comments = true }: { comments?: boolean } = {}): FlattenReport {
	const report: FlattenReport = { fields: 0, comments: 0, kept: 0, signed: false, pages: 0 };
	const acroForm = pdf.catalog.lookupMaybe(N("AcroForm"), PDFDict);
	if (acroForm) {
		const listed = acroForm.lookupMaybe(N("Fields"), PDFArray)?.size() ?? 0;
		if (acroForm.has(N("XFA")) && !listed) {
			throw new PdfFileError("This is an XFA form made with Adobe LiveCycle. Only Adobe Reader can draw it. Open it there and print it to a new PDF to flatten it.");
		}
		drawMissingAppearances(pdf, acroForm);
	}
	const fieldKeys = new Set<unknown>();
	for (const page of pdf.getPages()) {
		const annotations = page.node.lookupMaybe(N("Annots"), PDFArray);
		if (!annotations) continue;
		const keep: (PDFRef | PDFDict)[] = [];
		let changed = false;
		for (let i = 0; i < annotations.size(); i++) {
			const entry = annotations.get(i) as PDFRef | PDFDict;
			const annotation = annotations.lookup(i);
			if (!(annotation instanceof PDFDict)) {
				changed = true;
				continue;
			}
			const kind = nameText(annotation.lookup(N("Subtype")));
			const flags = annotation.lookup(N("F"));
			// Bit 2 is Hidden and bit 6 is NoView: the reader never sees these, so they are removed undrawn.
			const hidden = flags instanceof PDFNumber && (flags.asNumber() & 0b100010) !== 0;
			if (kind === "Widget") {
				if (!hidden) paint(pdf, page, annotation, false);
				const parent = annotation.get(N("Parent"));
				const own = annotation.has(N("T"));
				fieldKeys.add(own || !parent ? entry : parent);
				if (nameText(annotation.lookup(N("FT"))) === "Sig" && annotation.has(N("V"))) report.signed = true;
				changed = true;
			} else if (comments && (kind === "Popup" || MARKUP.has(kind))) {
				if (kind === "Popup") {
					// A popup belongs to its comment. It stays only while a sticky note still needs it.
					const parent = annotation.lookup(N("Parent"));
					if (parent instanceof PDFDict && nameText(parent.lookup(N("Subtype"))) === "Text") keep.push(entry);
					else changed = true;
					continue;
				}
				if (hidden || paint(pdf, page, annotation, kind === "Highlight")) {
					if (!hidden) report.comments++;
					changed = true;
				} else {
					keep.push(entry);
					report.kept++;
				}
			} else {
				keep.push(entry);
				if (kind !== "Link" && kind !== "Popup") report.kept++;
			}
		}
		if (changed) {
			report.pages++;
			page.node.set(N("Annots"), pdf.context.obj(keep));
		}
	}
	report.fields = fieldKeys.size;
	if (acroForm) {
		pdf.catalog.delete(N("AcroForm"));
		// Certification and usage-rights signatures no longer match the changed file.
		pdf.catalog.delete(N("Perms"));
	}
	return report;
}
