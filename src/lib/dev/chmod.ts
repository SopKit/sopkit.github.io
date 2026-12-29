/** Unix permission bits: octal, symbolic text (ls -l), chmod clauses and umask. */

export const PERMISSION_BITS = [
	{ who: "Owner", letter: "u", read: 0o400, write: 0o200, execute: 0o100 },
	{ who: "Group", letter: "g", read: 0o040, write: 0o020, execute: 0o010 },
	{ who: "Others", letter: "o", read: 0o004, write: 0o002, execute: 0o001 },
] as const;

export const SETUID = 0o4000;
export const SETGID = 0o2000;
export const STICKY = 0o1000;

export function toOctal(mode: number): string {
	return mode > 0o777 ? mode.toString(8).padStart(4, "0") : mode.toString(8).padStart(3, "0");
}

/** The nine characters ls -l shows, with s/S and t/T for the special bits. */
export function toSymbolic(mode: number): string {
	return PERMISSION_BITS.map(({ read, write, execute }, i) => {
		const special = mode & [SETUID, SETGID, STICKY][i];
		const letter = i === 2 ? "t" : "s";
		const run = mode & execute;
		return (mode & read ? "r" : "-") + (mode & write ? "w" : "-") + (special ? (run ? letter : letter.toUpperCase()) : run ? "x" : "-");
	}).join("");
}

/** The same mode as a chmod argument, for example u=rwx,g=rx,o=rx. */
export function toClauses(mode: number): string {
	return PERMISSION_BITS.map(({ letter, read, write, execute }, i) => {
		const special = mode & [SETUID, SETGID, STICKY][i];
		return `${letter}=${mode & read ? "r" : ""}${mode & write ? "w" : ""}${mode & execute ? "x" : ""}${special ? (i === 2 ? "t" : "s") : ""}`;
	}).join(",");
}

export function parseMode(input: string): number {
	const value = input.trim();
	// 755, 0755, 4755, 04755 and 0o755 are all common ways to write a mode.
	const octal = /^(?:0o)?(0?[0-7]{3,4})$/i.exec(value)?.[1];
	if (octal) return Number.parseInt(octal, 8);
	if (/^\d+$/.test(value)) {
		throw new Error(/[89]/.test(value) ? "Octal digits go from 0 to 7, so 8 and 9 are not possible." : "Enter three digits such as 755, or four such as 4755.");
	}
	// ls -l prints a file type before the nine letters and may add . or + after them.
	const match = /^[-dlbcps]?((?:[r-][w-][xsS-]){2}[r-][w-][xtT-])[.+@]?$/.exec(value);
	if (!match) throw new Error("Enter an octal mode such as 644, or nine characters such as rw-r--r--.");
	const letters = match[1];
	let mode = 0;
	PERMISSION_BITS.forEach(({ read, write, execute }, i) => {
		const [r, w, x] = letters.slice(i * 3, i * 3 + 3);
		if (r === "r") mode |= read;
		if (w === "w") mode |= write;
		if (x === "x" || x === "s" || x === "t") mode |= execute;
		if (/[sStT]/.test(x)) mode |= [SETUID, SETGID, STICKY][i];
	});
	return mode;
}

/** New files start from 666 and new directories from 777; the umask removes bits. */
export function applyUmask(umask: number): { file: number; directory: number } {
	return { file: 0o666 & ~umask, directory: 0o777 & ~umask };
}

export function describeMode(mode: number): string[] {
	const lines = PERMISSION_BITS.map(({ who, read, write, execute }) => {
		const can = [mode & read && "read", mode & write && "write", mode & execute && "execute"].filter(Boolean) as string[];
		if (!can.length) return `${who} can do nothing`;
		return `${who} can ${can.length > 1 ? `${can.slice(0, -1).join(", ")} and ${can[can.length - 1]}` : can[0]}`;
	});
	if (mode & SETUID) lines.push("Setuid: the program runs as the file's owner");
	if (mode & SETGID) lines.push("Setgid: a program runs with the file's group; new files in a directory take the directory's group");
	if (mode & STICKY) lines.push("Sticky: in this directory only a file's owner can delete or rename it");
	return lines;
}

export function modeWarnings(mode: number): string[] {
	const warnings: string[] = [];
	if (mode & 0o002 && !(mode & STICKY)) warnings.push("Every account on the machine can change this. Try 755 for directories or 644 for files, and fix the owner with chown instead.");
	PERMISSION_BITS.forEach(({ who, read, execute }) => {
		if (mode & execute && !(mode & read)) warnings.push(`${who}: execute without read lets a compiled program run, but a script cannot be read by its interpreter.`);
	});
	if (mode & SETUID && !(mode & 0o100)) warnings.push("Setuid without owner execute has no effect; ls shows it as a capital S.");
	return warnings;
}
