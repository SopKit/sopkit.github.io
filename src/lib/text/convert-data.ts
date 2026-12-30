/** JSON to and from tables, XML, YAML and readable text. Values keep their digits. */
import Papa from "papaparse";
import { columnLabels, readCsv, type Source } from "@/lib/csv/table";
import { type TypedValue, typedColumns, typedValue, uniqueNames } from "@/lib/csv/typed";
import { cellText, isBranch, isLosslessNumber, readJson, writeJson } from "./json-doc";
import { elementName, escapeAttribute, escapeXml, parseXml, type ValueOptions, xmlValue } from "./xml-doc";

type Row = Record<string, unknown>;
const hasKey = (row: Row, key: string) => Object.prototype.hasOwnProperty.call(row, key);
const isRecord = (value: unknown): value is Row => isBranch(value) && !Array.isArray(value);

/* ----------------------------------------------------------- JSON to rows */

export interface RowsOptions {
	/** address: {city} becomes a column address.city. */
	flatten: boolean;
	header: boolean;
	/** Puts an apostrophe in front of text that a spreadsheet would run as a formula. */
	disarm?: boolean;
}

function flattenInto(target: Row, value: Row, prefix: string): void {
	for (const [key, item] of Object.entries(value)) {
		const name = prefix ? `${prefix}.${key}` : key;
		if (isRecord(item) && Object.keys(item).length) flattenInto(target, item, name);
		else target[name] = item;
	}
}

/** Finds the list of records: the document itself, or the only list inside an outer object such as {"data": [...]}. */
export function findRecords(value: unknown): { records: unknown[]; from: string } {
	if (Array.isArray(value)) return { records: value, from: "" };
	if (isRecord(value)) {
		const lists = Object.entries(value).filter(([, item]) => Array.isArray(item) && item.length > 0 && item.every(isRecord));
		if (lists.length === 1) return { records: lists[0][1] as unknown[], from: lists[0][0] };
	}
	return { records: [value], from: "" };
}

export interface TableText {
	output: string;
	rows: number;
	columns: number;
	/** The key of the outer object that held the records. */
	from: string;
	/** Columns with text that a spreadsheet would run as a formula. */
	formulas: string[];
}

/** Text such as =1+1 or @SUM(A1). Signed numbers and phone numbers also start with + or - and are harmless. */
const FORMULA = /^(?:[=@\t\r]|[+-](?![\d\s().-]*$))/;

export function jsonToTable(source: string, delimiter: string, { flatten, header, disarm = false }: RowsOptions): TableText {
	const { records, from } = findRecords(readJson(source));
	if (!records.length) throw new Error("The list is empty, so there is nothing to put in a table.");
	let table: string[][];
	if (records.every(Array.isArray)) {
		// A list of lists already has the shape of a table.
		table = (records as unknown[][]).map((row) => row.map(cellText));
	} else {
		const rows = records.map((record) => {
			if (!isRecord(record)) return { value: record };
			if (!flatten) return record;
			const flat: Row = {};
			flattenInto(flat, record, "");
			return flat;
		});
		// Records do not have to hold the same keys, so every record adds its own.
		const names = new Set<string>();
		for (const row of rows) for (const key of Object.keys(row)) names.add(key);
		if (!names.size) throw new Error("The records hold no fields.");
		const columns = [...names];
		table = rows.map((row) => columns.map((name) => cellText(hasKey(row, name) ? row[name] : "")));
		if (header) table.unshift(columns);
	}
	const width = table.reduce((most, row) => Math.max(most, row.length), 0);
	const named = header && !records.every(Array.isArray) ? table[0] : [];
	const risky = new Set<number>();
	table.forEach((row) => {
		row.forEach((text, column) => {
			if (!FORMULA.test(text)) return;
			risky.add(column);
			if (disarm) row[column] = `'${text}`;
		});
	});
	return { output: Papa.unparse(table, { delimiter, newline: "\r\n" }), rows: records.length, columns: width, from, formulas: [...risky].sort((a, b) => a - b).map((column) => named[column] ?? `column ${column + 1}`) };
}

/* ----------------------------------------------------------- rows to JSON */

export type JsonShape = "objects" | "arrays" | "keyed";

export interface TableToJsonOptions {
	shape: JsonShape;
	typed: boolean;
	/** address.city becomes {"address": {"city": …}}. */
	nest: boolean;
	delimiter?: string;
	indent?: string;
}

function setNested(target: Row, path: string, value: unknown): void {
	const keys = path.split(".");
	if (keys.length === 1 || keys.some((key) => !key || key === "__proto__")) {
		target[path] = value;
		return;
	}
	let node = target;
	for (const key of keys.slice(0, -1)) {
		if (!hasKey(node, key)) node[key] = {};
		if (!isRecord(node[key])) {
			// "a" and "a.b" cannot both exist as keys, so the longer name stays flat.
			target[path] = value;
			return;
		}
		node = node[key] as Row;
	}
	node[keys[keys.length - 1]] = value;
}

export interface JsonText {
	output: string;
	rows: number;
	columns: number;
	delimiter: string;
	encoding: string;
	/** Columns whose cells became numbers or true/false. */
	typedNames: string[];
	uneven: number[];
	/** First cells that occur more than once. In an object only the last of these rows can stay. */
	repeated: string[];
}

export function tableToJson(source: Source | string, { shape, typed, nest, delimiter, indent = "  " }: TableToJsonOptions): JsonText {
	const table = readCsv(source, { delimiter });
	const names = uniqueNames(table.header);
	const types = typed ? typedColumns(table.rows, names.length) : names.map(() => "text" as const);
	const cells = (row: string[]): TypedValue[] => row.map((cell, index) => typedValue(cell, types[index]));
	let value: unknown;
	if (shape === "arrays") value = [names, ...table.rows.map(cells)];
	else {
		const records = table.rows.map((row) => {
			const record: Row = {};
			cells(row).forEach((cell, index) => (nest ? setNested(record, names[index], cell) : (record[names[index]] = cell)));
			return record;
		});
		value = shape === "objects" ? records : Object.fromEntries(table.rows.map((row, index) => [row[0], records[index]]));
	}
	const [seen, repeated] = [new Set<string>(), new Set<string>()];
	if (shape === "keyed") for (const [key] of table.rows) (seen.has(key) ? repeated : seen).add(key);
	return {
		repeated: [...repeated],
		output: writeJson(value, indent || undefined),
		rows: table.rows.length,
		columns: names.length,
		delimiter: table.delimiter,
		encoding: table.encoding,
		typedNames: columnLabels(table).filter((_, index) => types[index] !== "text"),
		uneven: table.uneven,
	};
}

/* ------------------------------------------------------------ JSON to XML */

export interface JsonToXmlOptions {
	root: string;
	/** Tag for the items of a list that has no name of its own. */
	item: string;
	/** Keys that start with this become attributes. */
	attributePrefix: string;
	indent: string;
}

export function jsonToXml(source: string, { root, item, attributePrefix, indent }: JsonToXmlOptions): { output: string; renamed: string[]; undeclared: string[] } {
	const value = readJson(source);
	const renamed = new Set<string>();
	const [used, declared] = [new Set<string>(), new Set(["xml", "xmlns"])];
	const prefixOf = (name: string) => {
		if (name.includes(":")) used.add(name.split(":")[0]);
		return name;
	};
	const tag = (key: string) => {
		const name = elementName(key);
		if (name !== key) renamed.add(`${key || "(empty)"} → ${name}`);
		return prefixOf(name);
	};
	// A namespace is declared with an attribute that starts with xmlns, which no element may be called.
	const attributeName = (key: string) => {
		if (key !== "xmlns" && !/^xmlns:[\p{L}_][\p{L}\p{M}\p{N}_.-]*$/u.test(key)) return tag(key);
		if (key.includes(":")) declared.add(key.slice(6));
		return key;
	};
	const line = indent ? "\n" : "";
	const write = (key: string, node: unknown, level: number): string => {
		const pad = indent.repeat(level);
		const name = tag(key);
		if (Array.isArray(node)) {
			if (!node.length) return `${pad}<${name}/>`;
			// A list inside a list needs a tag of its own, or the inner limits would be lost.
			return node.map((entry) => (Array.isArray(entry) ? `${pad}<${name}>${line}${entry.map((inner) => write(item, inner, level + 1)).join(line)}${line}${pad}</${name}>` : write(key, entry, level))).join(line);
		}
		if (!isRecord(node)) {
			const text = cellText(node);
			return text === "" ? `${pad}<${name}/>` : `${pad}<${name}>${escapeXml(text)}</${name}>`;
		}
		let attributes = "";
		let text = "";
		const children: string[] = [];
		for (const [childKey, child] of Object.entries(node)) {
			if (attributePrefix && childKey.startsWith(attributePrefix) && childKey.length > attributePrefix.length && !isBranch(child)) attributes += ` ${attributeName(childKey.slice(attributePrefix.length))}="${escapeAttribute(cellText(child))}"`;
			else if (childKey === "#text" && !isBranch(child)) text = escapeXml(cellText(child));
			else children.push(write(childKey, child, level + 1));
		}
		if (!children.length) return text === "" ? `${pad}<${name}${attributes}/>` : `${pad}<${name}${attributes}>${text}</${name}>`;
		// Words next to elements: added line breaks would become part of the text.
		if (text) return `${pad}<${name}${attributes}>${text}${children.map((child) => child.trimStart()).join("")}</${name}>`;
		return `${pad}<${name}${attributes}>${line}${children.join(line)}${line}${pad}</${name}>`;
	};
	const keys = isRecord(value) ? Object.keys(value) : [];
	// {"order": {...}} already names its root element.
	const own = keys.length === 1 && !Array.isArray((value as Row)[keys[0]]) && !keys[0].startsWith("#") && !(attributePrefix && keys[0].startsWith(attributePrefix));
	const body = own ? write(keys[0], (value as Row)[keys[0]], 0) : Array.isArray(value) ? write(root || "root", { [item || "item"]: value }, 0) : write(root || "root", value, 0);
	return { output: `<?xml version="1.0" encoding="UTF-8"?>${line || "\n"}${body}`, renamed: [...renamed], undeclared: [...used].filter((prefix) => !declared.has(prefix)) };
}

export const xmlToJson = (source: string, options: ValueOptions, indent: string) => writeJson(xmlValue(parseXml(source).root, options), indent || undefined);

/* ----------------------------------------------------------- JSON to text */

export type TextStyle = "outline" | "lines" | "values";

const labelOf = (key: string) => key.replace(/[_-]+/g, " ").replace(/(\p{Ll})(\p{Lu})/gu, "$1 $2").trim() || key;

/** An indented outline, one "path: value" line for each value, or the bare values. */
export function jsonToText(source: string, style: TextStyle, tidyNames: boolean): string {
	const value = readJson(source);
	const name = (key: string) => (tidyNames ? labelOf(key) : key);
	const lines: string[] = [];
	const plain = (item: unknown) => (item === null ? (style === "values" ? "" : "none") : cellText(item));
	const walk = (node: unknown, level: number, path: string): void => {
		if (!isBranch(node)) {
			lines.push(style === "lines" && path ? `${path}: ${plain(node).replace(/\r?\n/g, " ")}` : plain(node));
			return;
		}
		const pad = "  ".repeat(level);
		const isList = Array.isArray(node);
		for (const [key, child] of Object.entries(node)) {
			if (style !== "outline") {
				const at = isList ? `${path}[${Number(key) + 1}]` : path ? `${path}.${name(key)}` : name(key);
				if (style === "lines" && isBranch(child) && !Object.keys(child).length) lines.push(`${at}: none`);
				else walk(child, 0, at);
				continue;
			}
			const mark = isList ? "- " : "";
			if (!isBranch(child)) lines.push(`${pad}${mark}${isList ? "" : `${name(key)}: `}${plain(child).replace(/\r?\n/g, `\n${pad}  `)}`);
			else if (!Object.keys(child).length) lines.push(`${pad}${mark}${isList ? "" : `${name(key)}: `}none`);
			else if (isList) {
				// The first line of a record stands next to its hyphen.
				const at = lines.length;
				walk(child, level + 1, "");
				lines[at] = `${pad}- ${lines[at].slice(pad.length + 2)}`;
			} else {
				lines.push(`${pad}${name(key)}:`);
				walk(child, level + 1, "");
			}
		}
	};
	walk(value, 0, "");
	const output = lines.join("\n");
	if (!output.trim()) throw new Error("This JSON holds no values, so there is no text to show.");
	return output;
}

/* ------------------------------------------------------------------- YAML */

export async function jsonToYaml(source: string, { indent = 2, quoteAll = false }: { indent?: number; quoteAll?: boolean } = {}): Promise<string> {
	const { Scalar, stringify } = await import("yaml");
	const prepare = (value: unknown): unknown => {
		if (isLosslessNumber(value)) {
			const digits = value.toString();
			if (/^-?[1-9]\d*$/.test(digits)) return BigInt(digits);
			const scalar = new Scalar(Number(digits));
			// 1.10 keeps its zero.
			const places = /^-?\d+\.(\d+)$/.exec(digits)?.[1].length;
			if (places) scalar.minFractionDigits = places;
			return scalar;
		}
		if (Array.isArray(value)) return value.map(prepare);
		return isRecord(value) ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, prepare(item)])) : value;
	};
	return stringify(prepare(readJson(source)), { indent, lineWidth: 0, compat: "yaml-1.1", ...(quoteAll ? { defaultStringType: "QUOTE_DOUBLE" as const, defaultKeyType: "PLAIN" as const } : {}) });
}

/** Values that older YAML 1.1 parsers, such as PyYAML, read in another way than YAML 1.2 does. */
const DIFFERS = /^(?:yes|no|on|off|[-+]?0[0-7_]+|[-+]?0b[01_]+|0o[0-7]+|[-+]?\d[\d_]*_[\d_]*|[-+]?[1-9]\d*(?::[0-5]?\d)+)$/i;

export interface YamlJson {
	output: string;
	documents: number;
	comments: boolean;
	/** Tags that JSON cannot hold, such as !Ref in CloudFormation. */
	tags: string[];
	/** Plain values with another meaning in YAML 1.1, with their line. */
	differs: string[];
	/** .inf and .nan became null. */
	notFinite: boolean;
}

export async function yamlToJson(source: string, { indent = "  ", old = false }: { indent?: string; old?: boolean } = {}): Promise<YamlJson> {
	const [{ isScalar, parseAllDocuments, visit }, { LosslessNumber }] = await Promise.all([import("yaml"), import("lossless-json")]);
	if (!source.trim()) throw new Error("Enter some YAML first.");
	const parsed = parseAllDocuments(source, { version: old ? "1.1" : "1.2", merge: true, prettyErrors: false });
	const documents = Array.isArray(parsed) ? parsed : [];
	if (!documents.length) throw new Error("There is no data in this YAML, only comments or empty lines.");
	const lineOf = (offset: number) => source.slice(0, offset).split("\n").length;
	const [tags, differs] = [new Set<string>(), new Set<string>()];
	let [comments, notFinite] = [false, false];
	const look = (node: { comment?: string | null; commentBefore?: string | null; tag?: string }) => {
		if (node.comment || node.commentBefore) comments = true;
		if (node.tag?.startsWith("!") || (node.tag && !node.tag.startsWith("tag:yaml.org,2002:"))) tags.add(node.tag);
	};
	const values = documents.map((document) => {
		const problem = document.errors[0];
		if (problem) {
			const before = source.slice(0, problem.pos[0]);
			throw new Error(`Line ${before.split("\n").length}, column ${problem.pos[0] - before.lastIndexOf("\n")}: ${problem.message}`);
		}
		look(document);
		visit(document, {
			Node: (_key, node) => look(node),
			Scalar(_key, node) {
				look(node);
				if (!old && node.type === "PLAIN" && node.source && DIFFERS.test(node.source)) differs.add(`${node.source} (line ${lineOf(node.range?.[0] ?? 0)})`);
				if (typeof node.value === "number" && !Number.isFinite(node.value)) {
					node.value = null;
					notFinite = true;
				}
				// Digits that JavaScript would round, if JSON can write them as they are.
				else if (typeof node.value === "number" && node.source && /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(node.source) && String(node.value) !== node.source) node.value = new LosslessNumber(node.source);
				else if (node.value instanceof Date) node.value = node.source ?? node.value.toISOString();
				else if (typeof node.value === "bigint") node.value = new LosslessNumber(String(node.value));
				// !!binary is base64 text already.
				else if (node.value instanceof Uint8Array) node.value = node.source?.replace(/\s+/g, "") ?? "";
			},
			Pair(_key, pair) {
				if (isScalar(pair.key) && isLosslessNumber(pair.key.value)) pair.key.value = String(pair.key.value);
			},
		});
		return withoutMaps(document.toJS({ maxAliasCount: 1000 }), []);
	});
	return { output: writeJson(values.length === 1 ? values[0] : values, indent || undefined), documents: values.length, comments, tags: [...tags], differs: [...differs], notFinite };
}

/** !!set and !!omap come out as a Set and a Map, which JSON would write as {}. */
function withoutMaps(value: unknown, above: unknown[]): unknown {
	if (typeof value !== "object" || value === null || isLosslessNumber(value)) return value;
	if (above.includes(value)) throw new Error("An anchor in this YAML refers to itself. JSON cannot hold a value that contains itself.");
	const inside = [...above, value];
	if (Array.isArray(value)) return value.map((entry) => withoutMaps(entry, inside));
	const entries = value instanceof Set ? [...value].map((key) => [String(key), null]) : value instanceof Map ? [...value].map(([key, entry]) => [String(key), entry]) : Object.entries(value);
	return Object.fromEntries(entries.map(([key, entry]) => [key, withoutMaps(entry, inside)]));
}
