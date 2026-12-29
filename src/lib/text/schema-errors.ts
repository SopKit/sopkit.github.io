/** Turns the output of a JSON Schema check into sentences: where the fault is and what the schema asks for. */

export interface SchemaError {
	keyword: string;
	absoluteKeywordLocation: string;
	instanceLocation: string;
}

export interface SchemaFault {
	/** JSON Pointer of the value, "" for the whole document. */
	at: string;
	/** Name of the rule in the schema, such as minimum. */
	rule: string;
	/** JSON Pointer of the rule in the schema. */
	schema: string;
	message: string;
}

const isRecord = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === "object" && !Array.isArray(value);
const pointerOf = (location: string) => {
	const fragment = location.slice(location.indexOf("#") + 1);
	try {
		return decodeURIComponent(fragment);
	} catch {
		return fragment;
	}
};
const keysOf = (pointer: string) => (pointer ? pointer.slice(1).split("/").map((key) => key.replace(/~1/g, "/").replace(/~0/g, "~")) : []);

function find(value: unknown, pointer: string): unknown {
	let current = value;
	for (const key of keysOf(pointer)) {
		if (current === null || typeof current !== "object") return undefined;
		current = (current as Record<string, unknown>)[key];
	}
	return current;
}

const short = (value: unknown) => {
	const text = JSON.stringify(value) ?? "nothing";
	return text.length > 80 ? `${text.slice(0, 77)}...` : text;
};
const listOf = (values: unknown[]) => values.map(short).join(", ");
const typeOf = (value: unknown) => (value === null ? "null" : Array.isArray(value) ? "array" : typeof value === "number" && Number.isInteger(value) ? "integer" : typeof value);
const plural = (count: unknown, word: string, words = `${word}s`) => `${count} ${count === 1 ? word : words}`;
const missing = (wanted: unknown, value: unknown) => (Array.isArray(wanted) && isRecord(value) ? wanted.filter((key) => !Object.prototype.hasOwnProperty.call(value, key as string)) : []);
const missingKeys = (keys: unknown[]) => (keys.length === 1 ? `the key ${short(keys[0])} is missing` : `the keys ${listOf(keys)} are missing`);

function sentence(rule: string, wanted: unknown, value: unknown): string {
	const size = typeof value === "string" ? Array.from(value).length : Array.isArray(value) ? value.length : isRecord(value) ? Object.keys(value).length : 0;
	switch (rule) {
		case "type": return `must be ${(Array.isArray(wanted) ? wanted : [wanted]).join(" or ")}, but is ${typeOf(value)}`;
		case "required": return missingKeys(missing(wanted, value));
		case "enum": return `must be one of ${listOf(Array.isArray(wanted) ? wanted : [])}, but is ${short(value)}`;
		case "const": return `must be ${short(wanted)}, but is ${short(value)}`;
		case "minimum": return `must be at least ${wanted}, but is ${value}`;
		case "maximum": return `must be at most ${wanted}, but is ${value}`;
		case "exclusiveMinimum": return `must be more than ${wanted}, but is ${value}`;
		case "exclusiveMaximum": return `must be less than ${wanted}, but is ${value}`;
		case "multipleOf": return `must be a multiple of ${wanted}, but is ${value}`;
		case "minLength": return `needs at least ${plural(wanted, "character")}, but has ${size}`;
		case "maxLength": return `may have at most ${plural(wanted, "character")}, but has ${size}`;
		case "minItems": return `needs at least ${plural(wanted, "item")}, but has ${size}`;
		case "maxItems": return `may have at most ${plural(wanted, "item")}, but has ${size}`;
		case "minProperties": return `needs at least ${plural(wanted, "key")}, but has ${size}`;
		case "maxProperties": return `may have at most ${plural(wanted, "key")}, but has ${size}`;
		case "uniqueItems": return "holds the same item twice";
		case "pattern": return `does not match the pattern ${wanted}: ${short(value)}`;
		case "format": return `is not a valid ${wanted}: ${short(value)}`;
		case "contains": return "holds no item that fits the schema in contains";
		case "propertyNames": return "has a key whose name is not allowed";
		case "anyOf": return "fits none of the choices in anyOf";
		case "oneOf": return "must fit exactly one of the choices in oneOf";
		case "not": return "fits a schema that is excluded with not";
		case "dependentRequired":
		case "dependencies": {
			if (!isRecord(wanted) || !isRecord(value)) break;
			const faults = Object.entries(wanted).filter(([key]) => Object.prototype.hasOwnProperty.call(value, key)).map(([key, needs]) => [key, missing(needs, value)] as const).filter(([, keys]) => keys.length);
			if (faults.length) return faults.map(([key, keys]) => `${missingKeys(keys)}, which ${short(key)} requires`).join("; ");
		}
	}
	return `breaks the rule ${rule}${wanted === undefined ? "" : `: ${short(wanted)}`}`;
}

export function explainSchemaErrors(errors: SchemaError[], schema: unknown, document: unknown): SchemaFault[] {
	return errors.map(({ keyword, absoluteKeywordLocation, instanceLocation }) => {
		const at = pointerOf(instanceLocation);
		const place = pointerOf(absoluteKeywordLocation);
		const keys = keysOf(place);
		// A schema of the value false has no keyword of its own.
		const refused = keyword.endsWith("/validate");
		const rule = refused ? keys[keys.length - 1] ?? "false" : keyword.slice(keyword.lastIndexOf("/") + 1);
		const extra = /^(?:additional|unevaluated)(?:Properties|Items)$/.test(rule);
		let message = refused ? (extra ? "is not listed in the schema, and extra entries are not allowed" : "is not allowed by the schema") : sentence(rule, find(schema, place), find(document, at));
		const choice = place.match(/\/(?:anyOf|oneOf)\/(\d+)\//);
		if (choice) message = `(choice ${Number(choice[1]) + 1}) ${message}`;
		return { at, rule: refused && !extra ? "false" : rule, schema: place, message };
	});
}

export const describeFault = ({ at, message }: SchemaFault) => `${at || "Document"}: ${message}`;
