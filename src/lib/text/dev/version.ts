/** Semantic versions: reading, raising, sorting, and the ranges of npm. */

export interface Version {
	major: number;
	minor: number;
	patch: number;
	pre: string[];
	build: string;
}

const PATTERN = /^[v=\s]*(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z.-]+))?(?:\+([0-9A-Za-z.-]+))?$/;

export function readVersion(text: string): Version {
	const match = PATTERN.exec(text.trim());
	if (!match) throw new Error(`"${text.trim()}" is not a full version. It needs three numbers, such as 1.4.0 or 2.0.0-rc.1.`);
	const pre = match[4] ? match[4].split(".") : [];
	if (pre.some((part) => part === "" || /^0\d+$/.test(part)) || match[5]?.split(".").some((part) => part === "")) throw new Error(`The part after the hyphen in "${text.trim()}" has an empty piece or a number that starts with 0.`);
	return { major: Number(match[1]), minor: Number(match[2]), patch: Number(match[3]), pre, build: match[5] ?? "" };
}

export const writeVersion = ({ major, minor, patch, pre }: Version) => `${major}.${minor}.${patch}${pre.length ? `-${pre.join(".")}` : ""}`;

export function compareVersions(a: Version, b: Version): number {
	const numbers = a.major - b.major || a.minor - b.minor || a.patch - b.patch;
	if (numbers) return Math.sign(numbers);
	if (!a.pre.length || !b.pre.length) return Math.sign(b.pre.length - a.pre.length) || 0;
	for (let i = 0; i < Math.max(a.pre.length, b.pre.length); i++) {
		const [x, y] = [a.pre[i], b.pre[i]];
		if (x === undefined) return -1;
		if (y === undefined) return 1;
		const [nx, ny] = [/^\d+$/.test(x), /^\d+$/.test(y)];
		if (nx && ny && Number(x) !== Number(y)) return Number(x) < Number(y) ? -1 : 1;
		if (nx !== ny) return nx ? -1 : 1;
		if (x !== y) return x < y ? -1 : 1;
	}
	return 0;
}

export const BUMPS = ["Patch", "Minor", "Major", "Prerelease"];

/** The same steps as "npm version": raising 1.3.0-beta by a minor step gives 1.3.0. */
export function raise(version: Version, step: string, tag = "beta"): Version {
	const { major, minor, patch, pre } = version;
	const next = (values: Partial<Version>): Version => ({ major, minor, patch, pre: [], build: "", ...values });
	if (step === "Major") return pre.length && minor === 0 && patch === 0 ? next({}) : next({ major: major + 1, minor: 0, patch: 0 });
	if (step === "Minor") return pre.length && patch === 0 ? next({}) : next({ minor: minor + 1, patch: 0 });
	if (step === "Patch") return pre.length ? next({}) : next({ patch: patch + 1 });
	const name = tag.trim() || "beta";
	if (pre.length && pre[0] === name) {
		const last = pre.length - 1;
		return next({ pre: /^\d+$/.test(pre[last]) ? [...pre.slice(0, last), String(Number(pre[last]) + 1)] : [...pre, "1"] });
	}
	return pre.length ? next({ pre: [name, "0"] }) : next({ patch: patch + 1, pre: [name, "0"] });
}

interface Bound {
	sign: ">=" | ">" | "<" | "<=" | "=";
	version: Version;
}

const at = (major: number, minor = 0, patch = 0, pre: string[] = []): Version => ({ major, minor, patch, pre, build: "" });

function bounds(part: string): Bound[] {
	const match = /^(\^|~>?|>=|<=|>|<|=)?\s*v?(\d+|[xX*])(?:\.(\d+|[xX*]))?(?:\.(\d+|[xX*]))?(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(part);
	if (!match) throw new Error(`"${part}" is not an npm range. Examples: ^1.4.0, ~2.1, 1.x, >=1.2 <2, 1.2 - 1.5.`);
	const [, sign = "", ...raw] = match;
	const [major, minor, patch] = raw.slice(0, 3).map((value) => (value === undefined || /[xX*]/.test(value) ? null : Number(value)));
	const pre = raw[3]?.split(".") ?? [];
	if (major === null) return sign === "<" || sign === ">" ? [{ sign: "<", version: at(0, 0, 0, ["0"]) }] : [{ sign: ">=", version: at(0) }];
	const from = at(major, minor ?? 0, patch ?? 0, pre);
	const below = (version: Version): Bound => ({ sign: "<", version: { ...version, pre: ["0"] } });
	const top = minor === null ? at(major + 1) : at(major, minor + 1);
	switch (sign) {
		case "^":
			return [{ sign: ">=", version: from }, below(major > 0 || minor === null ? at(major + 1) : minor > 0 || patch === null ? at(0, minor + 1) : at(0, 0, patch + 1))];
		case "~":
		case "~>":
			return [{ sign: ">=", version: from }, below(top)];
		case ">":
			return [patch === null ? { sign: ">=", version: top } : { sign: ">", version: from }];
		case "<=":
			return [patch === null ? below(top) : { sign: "<=", version: from }];
		case ">=":
		case "<":
			return [sign === "<" && patch === null ? below(from) : { sign, version: from }];
		default:
			return patch === null ? [{ sign: ">=", version: from }, below(top)] : [{ sign: "=", version: from }];
	}
}

export function fitsRange(version: Version, range: string): boolean {
	return range.split("||").some((option) => {
		const hyphen = /^\s*(\S+)\s+-\s+(\S+)\s*$/.exec(option);
		const parts = hyphen ? [`>=${hyphen[1]}`, `<=${hyphen[2]}`] : option.trim().replace(/([<>=~^])\s+/g, "$1").split(/\s+/).filter(Boolean);
		const list = parts.length ? parts.flatMap(bounds) : [{ sign: ">=", version: at(0) } as Bound];
		const passes = list.every((bound) => {
			const order = compareVersions(version, bound.version);
			return bound.sign === "=" ? order === 0 : bound.sign === ">" ? order > 0 : bound.sign === ">=" ? order >= 0 : bound.sign === "<" ? order < 0 : order <= 0;
		});
		// npm only offers a prerelease when the range names a prerelease of the same three numbers.
		const named = !version.pre.length || list.some(({ version: v, sign }) => v.pre.length && !(sign === "<" && v.pre[0] === "0" && v.pre.length === 1) && v.major === version.major && v.minor === version.minor && v.patch === version.patch);
		return passes && named;
	});
}

export function versionReport(input: string, { bump, tag, range }: { bump: string; tag: string; range: string }) {
	const versions = input.split(/[\s,]+/).filter(Boolean).map((text) => readVersion(text));
	if (!versions.length) throw new Error("Enter a version such as 1.4.2.");
	const results = [];
	if (versions.length === 1) {
		const [version] = versions;
		results.push({ name: "Next version", text: `${writeVersion(version)} -> ${writeVersion(raise(version, bump, tag))}` });
		results.push({ name: "All steps", text: BUMPS.map((step) => `${step}: ${writeVersion(raise(version, step, tag))}`).join("\n") });
	} else {
		const sorted = [...versions].sort(compareVersions);
		results.push({ name: "Oldest to newest", text: sorted.map((version, i) => `${writeVersion(version)}${i && compareVersions(sorted[i - 1], version) === 0 ? " (equal to the one before)" : ""}`).join("\n") });
		results.push({ name: `Newest, raised (${bump.toLowerCase()})`, text: writeVersion(raise(sorted[sorted.length - 1], bump, tag)) });
	}
	if (range.trim()) results.push({ name: `Range ${range.trim()}`, text: versions.map((version) => `${writeVersion(version)}: ${fitsRange(version, range) ? "fits" : "does not fit"}`).join("\n") });
	return results;
}
