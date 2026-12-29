/** Differences between two JSON documents, by path. Key order and spacing do not matter. */
import { isBranch, isLosslessNumber, pathText, readJson, writeJson } from "./json-doc";

export interface JsonChange {
	kind: "added" | "removed" | "changed";
	path: string;
	before?: string;
	after?: string;
}

export interface JsonDiffOptions {
	/** Pairs list items by the value of this field and not by position. */
	matchBy?: string;
	/** Treats lists with the same items in another order as equal. */
	ignoreOrder?: boolean;
}

const print = (value: unknown) => writeJson(value);

function sameNumber(a: unknown, b: unknown): boolean {
	const number = (value: unknown) => typeof value === "number" || isLosslessNumber(value);
	if (!number(a) || !number(b)) return false;
	const plain = (value: unknown) => {
		const match = /^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(String(value));
		if (!match) return String(value);
		const digits = `${match[2]}${match[3] ?? ""}`.replace(/^0+/, "");
		const cut = digits.replace(/0+$/, "");
		// 1.0, 1 and 10e-1 have the same digits and the same power of ten.
		return cut === "" ? "0" : `${match[1]}${cut}|${Number(match[4] ?? 0) - (match[3]?.length ?? 0) + digits.length - cut.length}`;
	};
	return plain(a) === plain(b);
}

const isObject = (value: unknown): value is Record<string, unknown> => isBranch(value) && !Array.isArray(value);

/** Text that is equal for equal values, whatever the order of keys. */
function stamp(value: unknown): string {
	if (Array.isArray(value)) return `[${value.map(stamp).join(",")}]`;
	if (isObject(value)) return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${stamp(value[key])}`).join(",")}}`;
	return isLosslessNumber(value) || typeof value === "number" ? String(Number(String(value))) : JSON.stringify(value);
}

export function diffJson(left: string, right: string, { matchBy = "", ignoreOrder = false }: JsonDiffOptions = {}): JsonChange[] {
	const side = (name: string, text: string) => {
		try {
			return readJson(text);
		} catch (error) {
			throw new Error(`${name}: ${error instanceof Error ? error.message : String(error)}`);
		}
	};
	const changes: JsonChange[] = [];
	const visit = (a: unknown, b: unknown, path: (string | number)[]) => {
		if (isObject(a) && isObject(b)) {
			for (const key of Object.keys(a)) {
				if (Object.prototype.hasOwnProperty.call(b, key)) visit(a[key], b[key], [...path, key]);
				else changes.push({ kind: "removed", path: pathText([...path, key]), before: print(a[key]) });
			}
			for (const key of Object.keys(b)) if (!Object.prototype.hasOwnProperty.call(a, key)) changes.push({ kind: "added", path: pathText([...path, key]), after: print(b[key]) });
			return;
		}
		if (Array.isArray(a) && Array.isArray(b)) {
			const mark = (item: unknown) => (matchBy && isObject(item) && item[matchBy] !== undefined ? stamp(item[matchBy]) : null);
			const byField = matchBy !== "" && a.length + b.length > 0 && [...a, ...b].every((item) => mark(item) !== null) && new Set(a.map(mark)).size === a.length && new Set(b.map(mark)).size === b.length;
			if (byField || ignoreOrder) {
				const free = new Map<string, number[]>();
				const name = byField ? (item: unknown) => mark(item) as string : stamp;
				b.forEach((item, i) => free.set(name(item), [...(free.get(name(item)) ?? []), i]));
				const lost: number[] = [];
				a.forEach((item, i) => {
					const partner = free.get(name(item))?.shift();
					if (partner === undefined) lost.push(i);
					else visit(item, b[partner], [...path, i]);
				});
				for (const i of lost) changes.push({ kind: "removed", path: pathText([...path, i]), before: print(a[i]) });
				for (const i of [...free.values()].flat().sort((x, y) => x - y)) changes.push({ kind: "added", path: pathText([...path, i]), after: print(b[i]) });
				return;
			}
			for (let i = 0; i < Math.max(a.length, b.length); i++) {
				if (i >= b.length) changes.push({ kind: "removed", path: pathText([...path, i]), before: print(a[i]) });
				else if (i >= a.length) changes.push({ kind: "added", path: pathText([...path, i]), after: print(b[i]) });
				else visit(a[i], b[i], [...path, i]);
			}
			return;
		}
		if (a === b || sameNumber(a, b) || (isBranch(a) && isBranch(b) && stamp(a) === stamp(b))) return;
		changes.push({ kind: "changed", path: pathText(path), before: print(a), after: print(b) });
	};
	visit(side("First JSON", left), side("Second JSON", right), []);
	return changes;
}

export const diffReport = (changes: JsonChange[]) =>
	changes.map(({ kind, path, before, after }) => (kind === "changed" ? `~ ${path}: ${before} -> ${after}` : kind === "added" ? `+ ${path}: ${after}` : `- ${path}: ${before}`)).join("\n");
