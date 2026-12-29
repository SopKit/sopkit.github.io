import type { ColorReport, FontReport, ImageReport, PdfReport } from "./inspect";
import { compactRanges, summariseSizes } from "./page-size";

/** Turns the findings of `analysePdf` into plain sentences and lines. */

export const sizeLabel = (bytes: number) => (bytes < 1024 ? `${bytes} bytes` : bytes < 1048576 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1048576).toFixed(2)} MB`);
export const sharePart = (part: number, whole: number) => (whole ? `${((part / whole) * 100).toFixed(1)}%` : "0.0%");

/** "all 3 pages", "page 2", "pages 1, 4-9". */
export function pagesLabel(pages: number[], total: number): string {
	if (!pages.length) return "no page";
	if (pages.length === total && total > 1) return `all ${total} pages`;
	return `${pages.length === 1 ? "page" : "pages"} ${compactRanges(pages)}`;
}

export const fontState = (font: FontReport) =>
	font.embedded ? (font.subset ? "Embedded, only the letters used" : "Embedded, complete") : font.standard ? "Not embedded, a standard font" : "Not embedded, will be replaced where it is missing";

export function fontVerdict(fonts: FontReport[]): string {
	if (!fonts.length) return "This PDF has no fonts. Its pages are pictures or drawings, so there is no text to select or search.";
	const missing = fonts.filter((font) => !font.embedded);
	if (!missing.length) return `${fonts.length === 1 ? "The only font is" : fonts.length === 2 ? "Both fonts are" : `All ${fonts.length} fonts are`} embedded, so the text looks the same on every device.`;
	const custom = missing.filter((font) => !font.standard);
	const some = missing.length === 1 ? "1 font is" : `${missing.length} fonts are`;
	return custom.length
		? `${some} not embedded. ${custom.map(({ name }) => name).join(", ")} will be replaced on devices without ${custom.length === 1 ? "it" : "them"}, and many printers refuse such a file.`
		: `${some} not embedded, but only standard fonts that every PDF reader replaces with its own copy. PDF/A and many printers still require them to be embedded.`;
}

export function fontLines(fonts: FontReport[], total: number): string[] {
	return fonts.map((font) =>
		[
			font.name,
			`  ${font.type} · ${fontState(font)}${font.bytes ? ` · ${sizeLabel(font.bytes)}` : ""}`,
			`  ${font.pages.length ? `Text on ${pagesLabel(font.pages, total)}` : "Listed in the file, but no page text uses it"}`,
			...(font.readable ? [] : ["  Copying or searching text in this font may give wrong letters"]),
		].join("\n"),
	);
}

export function colorVerdict(colors: ColorReport[]): string {
	const printed = colors.filter(({ uses }) => uses.some((use) => use !== "comments and form fields"));
	if (!printed.length) return "No color is used: the pages are empty.";
	const has = (family: ColorReport["family"]) => printed.some((color) => color.family === family);
	const spot = printed.filter((color) => color.family === "Spot").length;
	const extra = spot ? `, plus ${spot} spot ${spot === 1 ? "color" : "colors"}` : "";
	if (has("RGB") && has("CMYK")) return `Mixed: this PDF uses both RGB and CMYK${extra}. For commercial printing the RGB parts still have to be converted.`;
	if (has("RGB")) return `RGB: this PDF is made for screens${extra}. A print shop converts it to CMYK, which can dull bright colors.`;
	if (has("CMYK")) return `CMYK: this PDF uses printing colors only${extra}.`;
	if (spot) return `Spot ${spot === 1 ? "color" : "colors"}${has("Gray") ? " and black" : ""}, without RGB or CMYK.`;
	if (has("Gray")) return "Gray: this PDF uses only black and shades of gray.";
	return `Device-independent color (${printed.map(({ label }) => label).join(", ")}).`;
}

export const colorLines = (colors: ColorReport[], total: number) => colors.map((color) => `${color.label}\n  ${color.uses.join(", ")} · ${pagesLabel(color.pages, total)}`);

export const imageLine = (image: ImageReport, total: number) =>
	`${image.width} × ${image.height} px · ${image.color} · ${image.format} · ${sizeLabel(image.bytes)} · ${image.ppi === null ? "not shown on any page" : `${image.ppi} ppi on ${pagesLabel(image.pages, total)}`}`;

const NOTE_NAMES: Record<string, string> = { Text: "sticky note", FreeText: "text box", Widget: "form field box", Highlight: "highlight", Underline: "underline", StrikeOut: "strikethrough", Squiggly: "wavy underline", Link: "link", FileAttachment: "attached file", Ink: "drawing", Stamp: "stamp", Square: "rectangle", Circle: "ellipse" };
export const noteName = (type: string, amount: number) => `${amount.toLocaleString("en-US")} ${(NOTE_NAMES[type] ?? type)}${amount === 1 ? "" : NOTE_NAMES[type] === "form field box" ? "es" : NOTE_NAMES[type] === "text box" ? "es" : "s"}`;

/** Label and value pairs for the overview. */
export function overview(report: PdfReport, encrypted: boolean): [string, string][] {
	const yes = (amount: number, word: string) => (amount ? `${amount.toLocaleString("en-US")} ${word}${amount === 1 ? "" : "s"}` : "None");
	return [
		["Pages", report.pages.toLocaleString("en-US")],
		["Page size", summariseSizes(report.sizes).join("\n")],
		["PDF version", report.version],
		["File size", `${sizeLabel(report.bytes)} (${report.bytes.toLocaleString("en-US")} bytes)`],
		["Protection", encrypted ? "Encrypted" : "None"],
		["Standard", report.standards.length ? `Says it follows ${report.standards.join(", ")}` : "None stated"],
		["Tagged for screen readers", report.tagged ? "Yes" : "No"],
		["Fast web view", report.fastWebView === "yes" ? "Yes" : report.fastWebView === "no" ? "No" : "Lost: the file was changed after it was prepared"],
		["Changes appended", report.appendedSaves ? `${report.appendedSaves} ${report.appendedSaves === 1 ? "time" : "times"}, earlier contents may still be inside` : "No"],
		["Bookmarks", yes(report.bookmarks, "bookmark")],
		["Attached files", yes(report.attachments, "file")],
		["Form fields", yes(report.formFields, "field")],
		["Digital signatures", yes(report.signatures, "signature")],
		["Layers", yes(report.layers, "layer")],
		["JavaScript", report.hasJavaScript ? "Yes, the file contains scripts" : "None"],
		["Comments and links", report.annotations.length ? report.annotations.map(([type, amount]) => noteName(type, amount)).join(", ") : "None"],
	];
}

/** The whole report for copying. */
export function reportText(name: string, report: PdfReport, encrypted: boolean): string {
	return [
		name,
		"",
		...overview(report, encrypted).map(([label, value]) => `${label}: ${value.replace(/\n/g, "; ")}`),
		"",
		"WHERE THE BYTES GO",
		...report.parts.map((part) => `${part.name}: ${sizeLabel(part.bytes)} · ${sharePart(part.bytes, report.bytes)}`),
		"",
		"FONTS",
		fontVerdict(report.fonts),
		...fontLines(report.fonts, report.pages),
		"",
		"COLORS",
		colorVerdict(report.colors),
		...colorLines(report.colors, report.pages),
		...(report.images.length ? ["", "IMAGES", ...report.images.map((image) => imageLine(image, report.pages))] : []),
	].join("\n");
}
