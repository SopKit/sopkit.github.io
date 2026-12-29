/** TypeScript types and JSON Schema from an example. All items of a list are read, so optional fields and mixed types are found. */
import { isLosslessNumber, readJson } from "./json-doc";

type Shape =
	| { kind: "plain"; name: "string" | "integer" | "number" | "boolean" | "null"; format?: string }
	| { kind: "list"; item: Shape | null }
	| { kind: "object"; count: number; fields: Map<string, { shape: Shape; seen: number }> }
	| { kind: "union"; members: Shape[] };

export interface TypeOptions {
	root: string;
	style: "interface" | "type";
	exported: boolean;
	readonly: boolean;
	/** The type of null when no other value was seen for a field. */
	unknownNull: boolean;
}

const FORMATS: [string, RegExp][] = [
	["date-time", /^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/],
	["date", /^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])$/],
	["uuid", /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i],
	["email", /^[\w.!#$%&'*+/=?^`{|}~-]+@[a-z\d-]+(?:\.[a-z\d-]+)+$/i],
	["uri", /^https?:\/\/[^\s<>"{}|\\^`]+$/i],
];
const formatOf = (text: string) => FORMATS.find(([, pattern]) => pattern.test(text))?.[0];

const isNumber = (shape: Shape) => shape.kind === "plain" && (shape.name === "integer" || shape.name === "number");

function shapeOf(value: unknown): Shape {
	if (value === null) return { kind: "plain", name: "null" };
	if (typeof value === "number" || isLosslessNumber(value)) return { kind: "plain", name: Number.isInteger(Number(String(value))) ? "integer" : "number" };
	if (typeof value === "string") return { kind: "plain", name: "string", format: formatOf(value) };
	if (Array.isArray(value)) return { kind: "list", item: value.map(shapeOf).reduce<Shape | null>((all, item) => (all ? merge(all, item) : item), null) };
	if (typeof value === "object") return { kind: "object", count: 1, fields: new Map(Object.entries(value as object).map(([key, item]) => [key, { shape: shapeOf(item), seen: 1 }])) };
	return { kind: "plain", name: typeof value as "string" };
}

function merge(a: Shape, b: Shape): Shape {
	if (a.kind === "union" || b.kind === "union") {
		const members = a.kind === "union" ? [...a.members] : [a];
		for (const next of b.kind === "union" ? b.members : [b]) {
			const at = members.findIndex((member) => member.kind === next.kind && (member.kind !== "plain" || member.name === (next as typeof member).name || (isNumber(member) && isNumber(next))));
			if (at < 0) members.push(next);
			else members[at] = merge(members[at], next);
		}
		return members.length === 1 ? members[0] : { kind: "union", members };
	}
	if (a.kind === "plain" && b.kind === "plain") {
		if (a.name === b.name) return a.format === b.format ? a : { kind: "plain", name: a.name };
		if (isNumber(a) && isNumber(b)) return { kind: "plain", name: "number" };
	}
	if (a.kind === "list" && b.kind === "list") return { kind: "list", item: a.item && b.item ? merge(a.item, b.item) : (a.item ?? b.item) };
	if (a.kind === "object" && b.kind === "object") {
		const fields = new Map(a.fields);
		for (const [key, field] of b.fields) {
			const known = fields.get(key);
			fields.set(key, known ? { shape: merge(known.shape, field.shape), seen: known.seen + field.seen } : field);
		}
		return { kind: "object", count: a.count + b.count, fields };
	}
	return { kind: "union", members: [a, b] };
}

const pascal = (text: string) => {
	const name = (text.normalize("NFC").match(/[\p{L}\p{N}]+/gu) ?? []).map((word) => word[0].toUpperCase() + word.slice(1)).join("");
	return !name ? "Item" : /^\p{N}/u.test(name) ? `_${name}` : name;
};
const singular = (name: string) => (/ies$/.test(name) && name.length > 4 ? `${name.slice(0, -3)}y` : /(?:ss|us|is|news|series)$/i.test(name) ? `${name}Item` : /(?:x|ch|sh|s)es$/.test(name) ? name.slice(0, -2) : /s$/.test(name) ? name.slice(0, -1) : `${name}Item`);

const typeName = (name: string) => (name === "integer" ? "number" : name);

export function jsonToTypes(source: string, { root, style, exported, readonly, unknownNull }: TypeOptions): string {
	const top = pascal(root || "Root");
	const used = new Map<string, string>();
	const known = new Map<string, string>();
	const written: string[] = [];
	const word = exported ? "export " : "";

	const write = (shape: Shape | null, name: string): string => {
		if (!shape) return "unknown";
		if (shape.kind === "plain") return shape.name === "null" && unknownNull ? "unknown" : typeName(shape.name);
		if (shape.kind === "union") {
			const names = [...new Set(shape.members.map((member) => (member.kind === "plain" ? typeName(member.name) : write(member, name))))];
			return names.sort((x, y) => Number(x === "null") - Number(y === "null")).join(" | ");
		}
		if (shape.kind === "list") {
			const item = write(shape.item, singular(name));
			return `${readonly ? "readonly " : ""}${/ \| |^readonly /.test(item) ? `(${item})` : item}[]`;
		}
		if (!shape.fields.size) return "Record<string, unknown>";
		const slot = written.push("") - 1;
		const body = [...shape.fields].map(([key, field]) => {
			const safe = /^[\p{L}_$][\p{L}\p{N}_$]*$/u.test(key) ? key : JSON.stringify(key);
			return `  ${readonly ? "readonly " : ""}${safe}${field.seen < shape.count ? "?" : ""}: ${write(field.shape, pascal(key))};`;
		});
		const text = `{\n${body.join("\n")}\n}`;
		// The same shape under two names needs one type only; two shapes with one name need two.
		const twin = known.get(text);
		if (twin && slot > 0) {
			written.splice(slot, 1);
			return twin;
		}
		let own = name;
		for (let count = 2; used.has(own); count++) own = `${name}${count}`;
		used.set(own, text);
		known.set(text, own);
		written[slot] = style === "type" ? `${word}type ${own} = ${text};` : `${word}interface ${own} ${text}`;
		return own;
	};

	const shape = shapeOf(readJson(source));
	if (shape.kind === "object" && shape.fields.size) {
		write(shape, top);
		return written.join("\n\n");
	}
	used.set(top, "");
	const alias = write(shape, shape.kind === "list" ? top : `${top}Value`);
	return [`${word}type ${top} = ${alias};`, ...written].join("\n\n");
}

export const DRAFTS = { "2020-12": "https://json-schema.org/draft/2020-12/schema", "draft-07": "http://json-schema.org/draft-07/schema#", "draft-04": "http://json-schema.org/draft-04/schema#" };
export interface SchemaOptions {
	draft: keyof typeof DRAFTS;
	/** Fields that every example has become required. */
	required: boolean;
	/** Refuses fields that are not in the example. */
	closed: boolean;
	formats: boolean;
}

export function jsonToSchema(source: string, { draft, required, closed, formats }: SchemaOptions): string {
	const write = (shape: Shape | null): Record<string, unknown> => {
		if (!shape) return {};
		if (shape.kind === "plain") return { type: shape.name, ...(formats && shape.format && !(draft === "draft-04" && (shape.format === "date" || shape.format === "uuid")) ? { format: shape.format } : {}) };
		if (shape.kind === "list") return shape.item ? { type: "array", items: write(shape.item) } : { type: "array" };
		if (shape.kind === "union") {
			const plain = shape.members.every((member) => member.kind === "plain" && !(formats && member.format));
			// "type" may hold a list of names, but not a list of objects.
			return plain ? { type: shape.members.map((member) => (member as { name: string }).name) } : { anyOf: shape.members.map(write) };
		}
		const always = [...shape.fields].filter(([, field]) => field.seen === shape.count).map(([key]) => key);
		return {
			type: "object",
			properties: Object.fromEntries([...shape.fields].map(([key, field]) => [key, write(field.shape)])),
			...(required && always.length ? { required: always } : {}),
			...(closed ? { additionalProperties: false } : {}),
		};
	};
	return JSON.stringify({ $schema: DRAFTS[draft], ...write(shapeOf(readJson(source))) }, null, 2);
}
