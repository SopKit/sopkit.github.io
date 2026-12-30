import { makeBooklet } from "./booklet";
import { dropOrphans } from "./drop-hidden-pages";
import { flattenPdf } from "./flatten";
import { keepPages } from "./keep-pages";
import { fileStem, numberBetween, openPdf, pagesWord, PdfFileError } from "./open-pdf";
import { pdfBlob, type PdfOutput } from "./page-marks";

/** Runs behind the booklet, flatten and odd/even pages. */

const count = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;

export interface BookletValues {
	files: File[];
	paper: string;
	margin: number | string;
	gap: number | string;
	direction: string;
}

export async function runBooklet(values: BookletValues, sheets: Record<string, [number, number]>): Promise<PdfOutput[]> {
	const file = values.files?.[0];
	const pdf = await openPdf(file);
	const sheet = sheets[values.paper] ?? sheets.A4;
	const margin = numberBetween(values.margin, "Margin", 0, 200);
	const gap = numberBetween(values.gap, "Center gap", 0, 200);
	if (sheet[1] - margin * 2 - gap < 144 || sheet[0] - margin * 2 < 144) throw new PdfFileError("The margin and gap leave too little room for the pages. Make them smaller or choose larger paper.");
	// Form values and comments sit above the page and are lost when a page is placed on a sheet, so draw them in first.
	flattenPdf(pdf);
	const pages = pdf.getPageCount();
	const booklet = await makeBooklet(pdf, { sheet, margin, gap, rightToLeft: values.direction.startsWith("Right") });
	const sides = booklet.getPageCount();
	const blanks = sides * 2 - pages;
	const landscape = `${values.paper} landscape`;
	return [
		{
			name: `${fileStem(file.name)}-booklet.pdf`,
			blob: pdfBlob(await booklet.save()),
			text: `${pagesWord(pages)} on ${count(sides / 2, "sheet")} of ${landscape} (${sides} printed sides${blanks ? `, ${count(blanks, "blank page")} at the end` : ""}).\nPrint at 100% on both sides, flipping on the short edge. Then fold the stack in the middle and staple the fold.`,
		},
	];
}

export async function runFlatten(values: { files: File[]; comments: boolean }): Promise<PdfOutput[]> {
	const file = values.files?.[0];
	const pdf = await openPdf(file);
	const report = flattenPdf(pdf, { comments: values.comments });
	if (!report.fields && !report.comments) {
		throw new PdfFileError(
			report.kept
				? `"${file.name}" has no form fields${values.comments ? "" : " (comments are switched off)"}. The ${count(report.kept, "note or attachment", "notes or attachments")} in it cannot be flattened, so nothing was changed.`
				: `"${file.name}" has no form fields or comments, so there is nothing to flatten. If it looks like a form, its boxes are already part of the page.`,
		);
	}
	const done = [report.fields && count(report.fields, "form field"), report.comments && count(report.comments, "comment or mark", "comments or marks")].filter(Boolean).join(" and ");
	const notes = [`Flattened ${done} on ${pagesWord(report.pages)}. Text on the page can still be selected.`];
	if (report.kept) notes.push(`Left in place: ${count(report.kept, "note, attachment or other item", "notes, attachments or other items")} that a drawing cannot replace.`);
	if (report.signed) notes.push("The file had a digital signature. Its picture is kept, but the signature itself is no longer valid, because the file has changed.");
	// Hidden fields and removed comments are only unlinked so far; take their contents out of the file too.
	await dropOrphans(pdf);
	return [{ name: `${fileStem(file.name)}-flattened.pdf`, blob: pdfBlob(await pdf.save({ updateFieldAppearances: false })), text: notes.join("\n") }];
}

/** Zero-based indexes of the odd (1, 3, 5) or even (2, 4, 6) pages. */
export function oddOrEven(pageCount: number, even: boolean, lastFirst = false): number[] {
	const pages = Array.from({ length: pageCount }, (_, i) => i).filter((i) => (i % 2 === 1) === even);
	return lastFirst ? pages.reverse() : pages;
}

export async function runOddEven(values: { files: File[]; parity: string; reverseEven: boolean }): Promise<PdfOutput[]> {
	const file = values.files?.[0];
	const pdf = await openPdf(file);
	const total = pdf.getPageCount();
	const wanted = values.parity.startsWith("Both") ? [false, true] : [values.parity.startsWith("Even")];
	if (total < 2 && wanted.includes(true)) throw new PdfFileError(`"${file.name}" has only 1 page, so there are no even pages to save.`);
	const outputs: PdfOutput[] = [];
	for (const even of wanted) {
		const reversed = even && values.reverseEven;
		const pages = oddOrEven(total, even, reversed);
		const output = await keepPages(pdf, pages);
		const listed = pages.map((i) => i + 1);
		const shown = listed.length > 12 ? `${listed.slice(0, 6).join(", ")} … ${listed.slice(-3).join(", ")}` : listed.join(", ");
		outputs.push({
			name: `${fileStem(file.name)}-${even ? "even" : "odd"}-pages${reversed ? "-reversed" : ""}.pdf`,
			blob: pdfBlob(await output.save()),
			text: `${pagesWord(pages.length)} of ${total}: ${shown}`,
		});
	}
	return outputs;
}
