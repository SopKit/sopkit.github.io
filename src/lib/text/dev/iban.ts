/** Checks a list of IBANs, one per line, and says why one is refused. */

interface IbanLibrary {
	countries: Record<string, { length: number; example: string }>;
	isValid(value: string): boolean;
	printFormat(value: string): string;
}

/** Countries that joined the SWIFT register after the library's list was made: only their length is known here. */
const NEWER: Record<string, number> = { DJ: 27, FK: 18, HN: 28, LY: 25, MN: 20, NI: 28, OM: 23, RU: 33, SD: 18, SO: 23, YE: 30 };

export interface IbanResult {
	input: string;
	valid: boolean;
	/** ISO code when it is in the register. */
	country: string | null;
	electronic: string;
	print: string;
	reason: string;
}

/** Rest of the number, read as digits with A = 10 to Z = 35, divided by 97 (ISO 7064). A right IBAN leaves 1. */
export function remainder(iban: string): number {
	let rest = 0;
	for (const sign of iban.slice(4) + iban.slice(0, 4)) for (const digit of String(parseInt(sign, 36))) rest = (rest * 10 + Number(digit)) % 97;
	return rest;
}

export function checkIban(input: string, library: IbanLibrary): IbanResult {
	const electronic = input.replace(/^\s*IBAN[\s:]+/i, "").replace(/[\s-]/g, "").toUpperCase();
	const code = electronic.slice(0, 2);
	const country = library.countries[code];
	const length = country?.length ?? NEWER[code];
	const result = { input: input.trim(), country: length ? code : null, electronic, print: electronic.replace(/(.{4})(?=.)/g, "$1 ") };
	const refuse = (reason: string) => ({ ...result, valid: false, reason });
	if (/[^A-Z0-9]/.test(electronic)) return refuse(`"${/[^A-Z0-9]/.exec(electronic)?.[0]}" does not belong in an IBAN. Only letters and digits are allowed.`);
	if (!/^[A-Z]{2}\d{2}/.test(electronic)) return refuse("An IBAN starts with two letters for the country and two check digits.");
	if (!length) return refuse(`${code} is not a country with IBANs in the list of this tool.`);
	if (electronic.length !== length) return refuse(`${electronic.length} characters in place of ${length} for ${code}. ${electronic.length < length ? "Some are missing." : "There are too many."}`);
	if (remainder(electronic) !== 1) return refuse("The check digits do not fit. A character is wrong, or two are swapped.");
	if (country && !library.isValid(electronic)) return refuse(`Letters and digits are not where ${code} puts them. An example: ${library.printFormat(country.example)}`);
	return { ...result, valid: true, reason: "Length, form and check digits are right." };
}

export function ibanReport(input: string, library: IbanLibrary): { text: string; csv: string[][] } {
	const results = input.split(/\r?\n/).filter((line) => line.trim()).map((line) => checkIban(line, library));
	if (!results.length) throw new Error("Enter an IBAN, or one on each line.");
	const names = new Intl.DisplayNames(["en"], { type: "region" });
	const place = (code: string | null) => (code ? `${code === "XK" ? "Kosovo" : names.of(code)} (${code})` : "");
	const good = results.filter((result) => result.valid).length;
	return {
		text: [
			...(results.length > 1 ? [`${good} of ${results.length} are valid`, ""] : []),
			...results.map((result) => `${result.print}\n  ${result.valid ? "Valid" : "Not valid"}${result.country ? `, ${place(result.country)}` : ""}. ${result.reason}`),
		].join("\n"),
		csv: [["iban", "valid", "country", "note"], ...results.map((result) => [result.electronic, result.valid ? "yes" : "no", result.country ?? "", result.reason])],
	};
}
