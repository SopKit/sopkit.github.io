/**
 * Reads an XLSX workbook with what is needed to print it: stored values, number
 * formats, fonts, fills, borders, column widths, merged cells and hidden rows.
 * The file is untrusted input, so only named parts are unpacked and sizes are capped.
 */
import { unzipSync } from "fflate";
import { indexedColour } from "./number-format";
import { type Attributes, scanXml } from "./xml";

export class WorkbookError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "WorkbookError";
	}
}

export const LIMITS = {
	fileBytes: 100_000_000,
	/** One XML part after unpacking. */
	partBytes: 300_000_000,
	cells: 2_000_000,
};

export interface CellFont {
	size: number;
	bold: boolean;
	italic: boolean;
	underline: boolean;
	colour: string;
}

export type RunFont = Pick<CellFont, "bold" | "italic" | "colour">;

export type BorderSide = "left" | "right" | "top" | "bottom";

export interface Border {
	width: number;
	colour: string;
}

export interface CellStyle {
	numberFormat: number;
	font: CellFont;
	fill: string;
	borders: Partial<Record<BorderSide, Border>>;
	horizontal: string;
	vertical: string;
	wrap: boolean;
	indent: number;
}

export interface Cell {
	column: number;
	/** Empty cells are kept only when they carry a style. */
	value: number | string | boolean | null;
	/** True for #N/A, #DIV/0! and the like. */
	error: boolean;
	style: number;
	/** Look of the longest part of a text with mixed formatting. */
	font?: RunFont;
}

export interface Row {
	index: number;
	hidden: boolean;
	/** Height in points, or 0 when the file does not set one. */
	height: number;
	/** The author set the height by hand. */
	fixed: boolean;
	cells: Cell[];
}

export interface ColumnRange {
	first: number;
	last: number;
	/** Width in characters of the default font. */
	width: number;
	hidden: boolean;
}

export interface Merge {
	top: number;
	left: number;
	bottom: number;
	right: number;
}

export interface Sheet {
	name: string;
	hidden: boolean;
	rows: Row[];
	columns: ColumnRange[];
	defaultWidth: number;
	merges: Merge[];
	/** Zero-based rows to repeat at the top of each page, from Print Titles or frozen panes. */
	titleRows: [number, number] | null;
	landscape: boolean;
	/** Charts, pictures and shapes sit on the sheet. */
	drawings: boolean;
	/** Colours may come from a table style or a conditional format, which are not read. */
	unreadFills: boolean;
	/** Formulas saved without a result, as some programs write them. */
	unsolved: number;
	/** Size of the area that holds values. */
	rowCount: number;
	columnCount: number;
}

export interface Workbook {
	sheets: Sheet[];
	styles: CellStyle[];
	formats: Map<number, string>;
	defaultFont: CellFont;
	date1904: boolean;
}

const PLAIN: CellFont = { size: 11, bold: false, italic: false, underline: false, colour: "" };

function checkContainer(bytes: Uint8Array): void {
	if (bytes.length === 0) throw new WorkbookError("This file is empty.");
	if (bytes.length > LIMITS.fileBytes) throw new WorkbookError(`This file is ${Math.round(bytes.length / 1e6)} MB. The limit is ${LIMITS.fileBytes / 1e6} MB, because the whole workbook has to fit in the browser's memory.`);
	if (bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0) {
		const text = new TextDecoder("utf-16le").decode(bytes.subarray(0, Math.min(bytes.length, 65_536) & ~1));
		throw new WorkbookError(
			text.includes("EncryptedPackage") || text.includes("EncryptionInfo")
				? "This workbook is protected with a password. Open it in Excel, remove the password under File > Info > Protect Workbook, save it, and choose it again."
				: "This is an old XLS workbook. Open it in Excel, Google Sheets or LibreOffice, save it as XLSX, and choose the new file.",
		);
	}
	if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
		const start = new TextDecoder().decode(bytes.subarray(0, 200)).trimStart();
		if (start.startsWith("%PDF-")) throw new WorkbookError("This file is already a PDF.");
		if (start.startsWith("<")) throw new WorkbookError("This file is a web page or XML table with an Excel name. Open it in Excel, save it as XLSX, and choose the new file.");
		throw new WorkbookError("This is not an XLSX workbook. A CSV or text file has to be opened in a spreadsheet program and saved as XLSX first.");
	}
}

function unpack(bytes: Uint8Array): Map<string, Uint8Array> {
	let tooLarge = false;
	const wanted = /\.(?:xml|rels)$/i;
	const unwanted = /(?:^|\/)(?:media|drawings|charts|embeddings|pivotcache|pivottables|externallinks|customxml|docprops)\//i;
	let files: Record<string, Uint8Array>;
	try {
		files = unzipSync(bytes, {
			filter: (file) => {
				if (!wanted.test(file.name) || unwanted.test(file.name)) return false;
				if (file.originalSize > LIMITS.partBytes) tooLarge = true;
				return !tooLarge;
			},
		});
	} catch {
		throw new WorkbookError("This workbook is damaged and cannot be unpacked. Open it in Excel, let Excel repair it, and save it again.");
	}
	if (tooLarge) throw new WorkbookError("A sheet in this workbook unpacks to more than 300 MB, which is too much for a browser. Split the workbook and try again.");
	return new Map(Object.entries(files).map(([name, data]) => [name.replace(/\\/g, "/").replace(/^\//, "").toLowerCase(), data]));
}

const flag = (attributes: Attributes, name = "val") => attributes[name] === undefined || !/^(0|false|none)$/i.test(attributes[name]);
const on = (value: string | undefined) => value === "1" || value === "true";
const number = (value: string | undefined, fallback = 0) => (value !== undefined && Number.isFinite(Number(value)) ? Number(value) : fallback);

/** Excel writes characters that XML cannot hold as _x000D_. */
const unescape = (text: string) => (text.includes("_x") ? text.replace(/_x([\dA-F]{4})_/gi, (_, hex) => String.fromCharCode(Number.parseInt(hex, 16))) : text);

/** Zero-based column and row of a reference such as "AB12". */
export function cellAt(reference: string): { column: number; row: number } {
	let column = 0;
	let i = 0;
	for (; i < reference.length; i++) {
		const code = reference.charCodeAt(i) & ~32;
		if (code < 65 || code > 90) break;
		column = column * 26 + code - 64;
	}
	return { column: column - 1, row: Number(reference.slice(i)) - 1 };
}

function tinted(hex: string, tint: number): string {
	if (!tint) return hex;
	// Mixing with white or black gives the lightness Excel's tint asks for; only the saturation can differ slightly.
	return [0, 2, 4]
		.map((i) => {
			const channel = Number.parseInt(hex.slice(i, i + 2), 16);
			const mixed = tint < 0 ? channel * (1 + tint) : channel + (255 - channel) * tint;
			return Math.round(Math.min(255, Math.max(0, mixed))).toString(16).padStart(2, "0");
		})
		.join("");
}

function readTheme(source: string | null): string[] {
	const names = ["lt1", "dk1", "lt2", "dk2", "accent1", "accent2", "accent3", "accent4", "accent5", "accent6", "hlink", "folHlink"];
	const found = new Map<string, string>();
	let current = "";
	if (source) {
		scanXml(source, {
			open(name, a) {
				if (names.includes(name)) current = name;
				else if (current && (name === "srgbClr" || name === "sysClr") && !found.has(current)) found.set(current, (a.lastClr ?? a.val ?? "").toLowerCase());
				if (name === "fontScheme") current = "";
			},
		});
	}
	const usual = ["ffffff", "000000", "e7e6e6", "44546a", "4472c4", "ed7d31", "a5a5a5", "ffc000", "5b9bd5", "70ad47", "0563c1", "954f72"];
	return names.map((name, i) => (/^[\da-f]{6}$/.test(found.get(name) ?? "") ? found.get(name) : usual[i]));
}

function colourOf(a: Attributes, theme: string[]): string {
	const tint = number(a.tint);
	if (a.rgb) return /^[\da-f]{6,8}$/i.test(a.rgb) ? tinted(a.rgb.slice(-6).toLowerCase(), tint) : "";
	if (a.theme !== undefined) return tinted(theme[number(a.theme)] ?? "000000", tint);
	if (a.indexed !== undefined) return tinted(indexedColour(number(a.indexed)), tint);
	return "";
}

const BORDER_WIDTH: Record<string, number> = { hair: 0.25, thin: 0.5, medium: 1, thick: 1.75, double: 1, mediumDashed: 1, mediumDashDot: 1, mediumDashDotDot: 1, slantDashDot: 1 };

function readStyles(source: string | null, theme: string[]): { styles: CellStyle[]; formats: Map<number, string>; defaultFont: CellFont } {
	const formats = new Map<number, string>();
	const fonts: CellFont[] = [];
	const fills: string[] = [];
	const borders: CellStyle["borders"][] = [];
	const styles: CellStyle[] = [];
	const path: string[] = [];
	let pattern = "";
	let side: BorderSide | null = null;
	if (source) {
		scanXml(source, {
			open(name, a) {
				const group = path[1];
				path.push(name);
				if (name === "numFmt" && group === "numFmts") formats.set(number(a.numFmtId), a.formatCode ?? "");
				else if (group === "fonts") {
					const font = fonts[fonts.length - 1];
					if (name === "font") fonts.push({ ...PLAIN });
					else if (name === "sz") font.size = Math.min(100, Math.max(4, number(a.val, 11)));
					else if (name === "b") font.bold = flag(a);
					else if (name === "i") font.italic = flag(a);
					else if (name === "u") font.underline = flag(a);
					else if (name === "color") font.colour = colourOf(a, theme);
				} else if (group === "fills") {
					if (name === "fill") fills.push("");
					else if (name === "patternFill") pattern = a.patternType ?? "none";
					else if (name === "fgColor" && pattern !== "none") fills[fills.length - 1] = colourOf(a, theme);
				} else if (group === "borders") {
					if (name === "border") borders.push({});
					else if (["left", "right", "top", "bottom", "start", "end"].includes(name)) {
						side = (name === "start" ? "left" : name === "end" ? "right" : name) as BorderSide;
						if (a.style && a.style !== "none") borders[borders.length - 1][side] = { width: BORDER_WIDTH[a.style] ?? 0.5, colour: "000000" };
					} else if (name === "color" && side) {
						const border = borders[borders.length - 1][side];
						if (border) border.colour = colourOf(a, theme) || "000000";
					}
				} else if (group === "cellXfs") {
					if (name === "xf") {
						styles.push({
							numberFormat: number(a.numFmtId),
							font: fonts[number(a.fontId)] ?? { ...PLAIN },
							fill: fills[number(a.fillId)] ?? "",
							borders: borders[number(a.borderId)] ?? {},
							horizontal: "",
							vertical: "",
							wrap: false,
							indent: 0,
						});
					} else if (name === "alignment") {
						Object.assign(styles[styles.length - 1], { horizontal: a.horizontal ?? "", vertical: a.vertical ?? "", wrap: on(a.wrapText), indent: number(a.indent) });
					}
				}
			},
			close(name) {
				path.pop();
				if (side && ["left", "right", "top", "bottom", "start", "end"].includes(name)) side = null;
			},
		});
	}
	const defaultFont = fonts[0] ?? { ...PLAIN };
	if (styles.length === 0) styles.push({ numberFormat: 0, font: defaultFont, fill: "", borders: {}, horizontal: "", vertical: "", wrap: false, indent: 0 });
	return { styles, formats, defaultFont };
}

interface SharedText {
	text: string;
	font?: RunFont;
}

function readStrings(source: string | null, theme: string[]): SharedText[] {
	const strings: SharedText[] = [];
	if (!source) return strings;
	let current = "";
	let font: RunFont | undefined;
	let longest = 0;
	let run: RunFont | undefined;
	let runLength = 0;
	let reading = false;
	let phonetic = false;
	scanXml(source, {
		open(name, a) {
			if (name === "si") {
				current = "";
				font = undefined;
				longest = 0;
			} else if (name === "r") {
				run = undefined;
				runLength = 0;
			} else if (name === "rPr") run = { bold: false, italic: false, colour: "" };
			else if (name === "b" && run) run.bold = flag(a);
			else if (name === "i" && run) run.italic = flag(a);
			else if (name === "color" && run) run.colour = colourOf(a, theme);
			else if (name === "rPh") phonetic = true;
			else if (name === "t") reading = !phonetic;
		},
		close(name) {
			if (name === "si") strings.push({ text: unescape(current), font });
			else if (name === "r" && runLength > longest) {
				longest = runLength;
				font = run;
			}
			else if (name === "rPh") phonetic = false;
			else if (name === "t") reading = false;
		},
		text(value) {
			if (!reading) return;
			current += value;
			runLength += value.trim().length;
		},
	});
	return strings;
}

function serialOf(iso: string): number | string {
	const time = Date.parse(/[zZ]|[+-]\d\d:?\d\d$/.test(iso) || !iso.includes("T") ? iso : `${iso}Z`);
	return Number.isNaN(time) ? iso : time / 86_400_000 + 25_569;
}

function readSheet(source: string, strings: SharedText[], budget: { cells: number }): Omit<Sheet, "name" | "hidden"> {
	const rows: Row[] = [];
	const columns: ColumnRange[] = [];
	const merges: Merge[] = [];
	const sheet = { defaultWidth: 0, titleRows: null as [number, number] | null, landscape: false, drawings: false, unreadFills: false, unsolved: 0, rowCount: 0, columnCount: 0 };
	let row: Row | null = null;
	let cell: { column: number; type: string; style: number } | null = null;
	let value = "";
	let hasValue = false;
	let formula = false;
	let collecting = false;
	let phonetic = false;
	let headers = 0;
	scanXml(source, {
		open(name, a) {
			switch (name) {
				case "row":
					row = { index: a.r ? number(a.r) - 1 : (rows[rows.length - 1]?.index ?? -1) + 1, hidden: on(a.hidden), height: number(a.ht), fixed: on(a.customHeight), cells: [] };
					rows.push(row);
					break;
				case "c": {
					if (!row) break;
					const column = a.r ? cellAt(a.r).column : (row.cells[row.cells.length - 1]?.column ?? -1) + 1;
					cell = { column, type: a.t ?? "n", style: number(a.s) };
					value = "";
					hasValue = false;
					formula = false;
					break;
				}
				case "v":
				case "t":
					collecting = cell !== null && !phonetic;
					if (collecting) hasValue = true;
					break;
				case "f": formula = true; break;
				case "rPh": phonetic = true; break;
				case "col":
					columns.push({ first: number(a.min, 1) - 1, last: number(a.max, 1) - 1, width: number(a.width), hidden: on(a.hidden) || a.width === "0" });
					break;
				case "sheetFormatPr":
					sheet.defaultWidth = number(a.defaultColWidth);
					break;
				case "mergeCell": {
					const [from, to = from] = (a.ref ?? "").split(":");
					const start = cellAt(from);
					const end = cellAt(to);
					if (start.row >= 0 && end.row >= start.row && end.column >= start.column) merges.push({ top: start.row, left: start.column, bottom: end.row, right: end.column });
					break;
				}
				case "pane":
					if (a.state?.startsWith("frozen")) headers = number(a.ySplit);
					break;
				case "pageSetup":
					sheet.landscape = a.orientation === "landscape";
					break;
				case "drawing":
				case "legacyDrawingHF":
				case "picture":
					sheet.drawings = true;
					break;
				case "tablePart":
				case "conditionalFormatting":
					sheet.unreadFills = true;
					break;
				default:
			}
		},
		close(name) {
			if (name === "v" || name === "t") collecting = false;
			else if (name === "rPh") phonetic = false;
			else if (name === "row") row = null;
			else if (name === "c" && cell && row) {
				if (--budget.cells < 0) throw new WorkbookError(`This workbook has more than ${LIMITS.cells.toLocaleString("en-US")} cells, which is too much for a browser to turn into a PDF. Split it into smaller files.`);
				const shown = hasValue ? convert(cell.type, value, strings) : null;
				if (formula && (shown === null || shown === "") && cell.type !== "str") sheet.unsolved++;
				if (shown !== null && shown !== "") {
					sheet.rowCount = Math.max(sheet.rowCount, row.index + 1);
					sheet.columnCount = Math.max(sheet.columnCount, cell.column + 1);
				}
				if (shown !== null || cell.style) {
					const font = cell.type === "s" ? strings[Number(value)]?.font : undefined;
					row.cells.push({ column: cell.column, value: shown === "" ? null : shown, error: cell.type === "e", style: cell.style, ...(font ? { font } : {}) });
				}
				cell = null;
			}
		},
		text(part) {
			if (collecting) value += part;
		},
	});
	rows.sort((a, b) => a.index - b.index);
	if (headers > 0 && headers <= 20) sheet.titleRows = [0, headers - 1];
	return { ...sheet, rows, columns, merges };
}

function convert(type: string, value: string, strings: SharedText[]): Cell["value"] {
	switch (type) {
		case "s": return strings[Number(value)]?.text ?? "";
		case "str":
		case "inlineStr": return unescape(value);
		case "b": return value.trim() === "1" || value.trim() === "true";
		case "e": return value;
		case "d": return serialOf(value.trim());
		default: return value.trim() === "" ? null : Number.isFinite(Number(value)) ? Number(value) : value;
	}
}

const pause = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

export async function readWorkbook(bytes: Uint8Array, signal?: AbortSignal): Promise<Workbook> {
	checkContainer(bytes);
	const files = unpack(bytes);
	const text = (path: string | undefined): string | null => {
		const data = path === undefined ? undefined : files.get(path.toLowerCase());
		if (!data) return null;
		const encoding = data[0] === 0xff && data[1] === 0xfe ? "utf-16le" : data[0] === 0xfe && data[1] === 0xff ? "utf-16be" : "utf-8";
		return new TextDecoder(encoding).decode(data);
	};
	const relations = (path: string, folder: string) => {
		const byId = new Map<string, string>();
		const byType = new Map<string, string>();
		scanXml(text(path) ?? "", {
			open(name, a) {
				if (name !== "Relationship" || !a.Target || a.TargetMode === "External") return;
				const target = a.Target.startsWith("/") ? a.Target.slice(1) : folder + a.Target.replace(/^\.\//, "");
				byId.set(a.Id, target);
				const type = a.Type?.slice(a.Type.lastIndexOf("/") + 1);
				if (type && !byType.has(type)) byType.set(type, target);
			},
		});
		return { byId, byType };
	};
	const main = relations("_rels/.rels", "").byType.get("officeDocument") ?? "xl/workbook.xml";
	const source = text(main);
	if (!source) {
		if (files.has("content.xml")) throw new WorkbookError("This is an OpenDocument (ODS) spreadsheet. Open it in LibreOffice or Google Sheets, save it as XLSX, and choose the new file.");
		throw new WorkbookError(
			/\.bin$/i.test(main)
				? "This is a binary XLSB workbook. Open it in Excel, save it as XLSX, and choose the new file."
				: "This ZIP file is not an XLSX workbook. If it is a Word or PowerPoint file, or a ZIP that holds a workbook, take the XLSX file out first.",
		);
	}
	const slash = main.lastIndexOf("/") + 1;
	const folder = main.slice(0, slash);
	const { byId, byType } = relations(`${folder}_rels/${main.slice(slash)}.rels`, folder);
	const listed: { name: string; hidden: boolean; path: string | undefined }[] = [];
	const titles = new Map<number, [number, number]>();
	let date1904 = false;
	let defined: { name: string; sheet: number } | null = null;
	scanXml(source, {
		open(name, a) {
			if (name === "sheet") listed.push({ name: a.name ?? `Sheet ${listed.length + 1}`, hidden: a.state === "hidden" || a.state === "veryHidden", path: byId.get(a.id) });
			else if (name === "workbookPr") date1904 = on(a.date1904);
			else if (name === "definedName") defined = { name: a.name ?? "", sheet: number(a.localSheetId, -1) };
		},
		close(name) {
			if (name === "definedName") defined = null;
		},
		text(value) {
			if (defined?.name !== "_xlnm.Print_Titles") return;
			const rows = /\$?(\d+):\$?(\d+)(?=$|,)/.exec(value);
			if (rows) titles.set(defined.sheet, [Number(rows[1]) - 1, Number(rows[2]) - 1]);
		},
	});
	const theme = readTheme(text(byType.get("theme")));
	const { styles, formats, defaultFont } = readStyles(text(byType.get("styles") ?? `${folder}styles.xml`), theme);
	const strings = readStrings(text(byType.get("sharedStrings") ?? `${folder}sharedStrings.xml`), theme);
	const budget = { cells: LIMITS.cells };
	const sheets: Sheet[] = [];
	for (const [index, { name, hidden, path }] of listed.entries()) {
		signal?.throwIfAborted();
		const xml = text(path);
		// Chart sheets have no cells.
		if (xml === null || !/<(?:\w+:)?worksheet[\s>]/.test(xml.slice(0, 2000))) continue;
		const sheet = readSheet(xml, strings, budget);
		sheets.push({ name, hidden, ...sheet, titleRows: titles.get(index) ?? sheet.titleRows });
		await pause();
	}
	if (sheets.length === 0) throw new WorkbookError("This workbook has no sheets with cells.");
	return { sheets, styles, formats, defaultFont, date1904 };
}
