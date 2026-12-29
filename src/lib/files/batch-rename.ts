/** Works out new names for a list of files. Nothing is renamed on the disk here. */

export interface RenameRules {
	/** Replaces the whole name when it is not empty. */
	name: string;
	find: string;
	replace: string;
	before: string;
	after: string;
	numbers: "none" | "end" | "start";
	start: number;
	digits: number;
	letters: "keep" | "lower" | "upper";
	spaces: "keep" | "hyphen" | "underscore" | "remove";
	/** ".JPG" becomes ".jpg". */
	lowerEnding: boolean;
}

export const DEFAULT_RULES: RenameRules = { name: "", find: "", replace: "", before: "", after: "", numbers: "none", start: 1, digits: 3, letters: "keep", spaces: "keep", lowerEnding: false };

export interface Renamed {
	from: string;
	to: string;
	/** Why the name differs from what the rules gave: a character or a clash. */
	note: string;
}

/** Characters Windows does not allow in names. macOS and Linux only refuse the slash. */
// biome-ignore lint/suspicious/noControlCharactersInRegex: control characters are not allowed either
const FORBIDDEN = /[<>:"/\\|?*\u0000-\u001f]/g;
const RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;
const SPACES = { keep: null, hyphen: "-", underscore: "_", remove: "" } as const;

export function splitName(file: string): [stem: string, ending: string] {
	const dot = file.lastIndexOf(".");
	return dot > 0 ? [file.slice(0, dot), file.slice(dot)] : [file, ""];
}

export function rulesProblem(rules: RenameRules): string {
	if (rules.numbers === "none") return "";
	if (!Number.isInteger(rules.start) || rules.start < 0 || rules.start > 1_000_000_000) return "Start at must be a whole number from 0 to 1,000,000,000.";
	if (!Number.isInteger(rules.digits) || rules.digits < 1 || rules.digits > 12) return "Digits must be a whole number from 1 to 12.";
	return "";
}

function build(file: string, index: number, rules: RenameRules): [stem: string, ending: string] {
	const [stem, ending] = splitName(file);
	let name = rules.name.trim() ? rules.name.trim() : stem;
	if (rules.find) name = name.split(rules.find).join(rules.replace);
	if (rules.letters === "lower") name = name.toLowerCase();
	if (rules.letters === "upper") name = name.toUpperCase();
	name = `${rules.before}${name}${rules.after}`;
	if (rules.numbers !== "none") {
		const number = String(rules.start + index).padStart(rules.digits, "0");
		name = rules.numbers === "start" ? `${number}${name ? "-" : ""}${name}` : `${name}${name ? "-" : ""}${number}`;
	}
	const glue = SPACES[rules.spaces];
	if (glue !== null) name = name.trim().replace(/\s+/g, glue);
	return [name, rules.lowerEnding ? ending.toLowerCase() : ending];
}

export function renameAll(files: readonly string[], rules: RenameRules): Renamed[] {
	const used = new Set<string>();
	return files.map((from, index) => {
		const [wanted, ending] = build(from, index, rules);
		const notes: string[] = [];
		const stem = wanted.replace(FORBIDDEN, "_");
		if (stem !== wanted) notes.push("a character that Windows does not allow became _");
		// Windows drops dots and blanks at the end of a name and refuses a few old device names.
		let base = stem.replace(/[. ]+$/, "").trimStart();
		if (!base) {
			base = "unnamed";
			notes.push("the name would be empty");
		} else if (RESERVED.test(base)) {
			base = `${base}_`;
			notes.push("Windows reserves this name");
		}
		let name = base + ending;
		for (let n = 2; used.has(name.toLowerCase()); n++) name = `${base} (${n})${ending}`;
		if (name !== base + ending) notes.push("this name was taken");
		used.add(name.toLowerCase());
		return { from, to: name, note: notes.join(", ") };
	});
}
