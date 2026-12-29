/** Regular expressions with what they accept, what they refuse, and their limits. All are tested in tests/unit/dev-tools.test.ts. */

export interface Pattern {
	pattern: string;
	yes: string[];
	no: string[];
	note: string;
}

export const PATTERNS: Record<string, Pattern> = {
	"E-mail address": { pattern: "^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$", yes: ["ada.lovelace+news@example.co.uk"], no: ["ada@example", "ada @example.com"], note: "The rule browsers use for email fields, plus a required dot in the domain. Only a message can prove that the mailbox exists." },
	"Web address": { pattern: "^https?:\\/\\/[^\\s\\/?#]+(?:[\\/?#][^\\s]*)?$", yes: ["https://example.com/a?b=1#c"], no: ["example.com", "ftp://example.com"], note: "Checks the shape only. In code, new URL(text) is the stricter test." },
	"Date as 2026-01-31": { pattern: "^\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])$", yes: ["2026-01-31"], no: ["2026-13-01", "26-1-3"], note: "Lets 2026-02-31 pass. A pattern cannot know the length of a month in a readable way." },
	"Date as 31/01/2026": { pattern: "^(?:0?[1-9]|[12]\\d|3[01])\\/(?:0?[1-9]|1[0-2])\\/\\d{4}$", yes: ["31/01/2026", "1/2/2026"], no: ["01/31/2026"], note: "Day first, as in India and the United Kingdom." },
	"Time, 24 hours": { pattern: "^(?:[01]\\d|2[0-3]):[0-5]\\d(?::[0-5]\\d)?$", yes: ["23:59", "07:05:30"], no: ["24:00", "7:05"], note: "Seconds are optional." },
	"IPv4 address": { pattern: "^(?:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)(?:\\.(?!$)|$)){4}$", yes: ["192.168.0.1"], no: ["256.1.1.1", "192.168.0", "01.2.3.4"], note: "Refuses leading zeros, because some programs read them as octal." },
	"Hex colour": { pattern: "^#(?:[0-9A-Fa-f]{3,4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$", yes: ["#fff", "#1A2B3C80"], no: ["#12345", "fff"], note: "Takes the forms with transparency as well." },
	"Whole number": { pattern: "^-?(?:0|[1-9]\\d*)$", yes: ["0", "-42"], no: ["007", "1.5"], note: "Refuses leading zeros." },
	"Decimal number": { pattern: "^-?\\d+(?:\\.\\d+)?$", yes: ["3.14", "-7"], no: [".5", "1,5"], note: "Decimal point only. Swap \\. for , where the comma is used." },
	"Number with thousands separators": { pattern: "^-?\\d{1,3}(?:,\\d{3})*(?:\\.\\d+)?$", yes: ["1,234,567.89"], no: ["12,34,567", "1234,567"], note: "Western grouping. For lakh grouping use ^\\d{1,3}(?:,\\d{2})*,\\d{3}$." },
	UUID: { pattern: "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$", yes: ["f47ac10b-58cc-4372-a567-0e02b2c3d479"], no: ["f47ac10b58cc4372a5670e02b2c3d479"], note: "Versions 1 to 8 of RFC 9562. The all-zero UUID does not match." },
	Slug: { pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$", yes: ["my-first-post-2"], no: ["-post", "my--post", "Post"], note: "Small letters, digits and single hyphens." },
	"Semantic version": { pattern: "^(0|[1-9]\\d*)\\.(0|[1-9]\\d*)\\.(0|[1-9]\\d*)(?:-((?:0|[1-9]\\d*|\\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\\.(?:0|[1-9]\\d*|\\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\\+([0-9a-zA-Z-]+(?:\\.[0-9a-zA-Z-]+)*))?$", yes: ["1.0.0-rc.1+build.5"], no: ["1.0", "01.0.0"], note: "The expression published on semver.org." },
	"Indian mobile number": { pattern: "^(?:\\+91[\\s-]?|0)?[6-9]\\d{4}[\\s-]?\\d{5}$", yes: ["+91 98765 43210", "09876543210"], no: ["5876543210"], note: "Ten digits that start with 6, 7, 8 or 9." },
	"Phone number, E.164": { pattern: "^\\+[1-9]\\d{6,14}$", yes: ["+442079460958"], no: ["02079460958", "+44 20 7946 0958"], note: "The form for databases and SMS services: no spaces." },
	"Indian PIN code": { pattern: "^[1-9]\\d{2}\\s?\\d{3}$", yes: ["834001", "834 001"], no: ["034001"], note: "Six digits, never starting with 0." },
	"US ZIP code": { pattern: "^\\d{5}(?:-\\d{4})?$", yes: ["94105", "94105-1804"], no: ["9410"], note: "Store it as text, or the leading zero of Boston disappears." },
	"Indian PAN": { pattern: "^[A-Z]{3}[ABCFGHJLPT][A-Z]\\d{4}[A-Z]$", yes: ["ABCPE1234F"], no: ["ABCDE1234F", "abcpe1234f"], note: "The fourth letter names the kind of holder, P for a person." },
	"File ending": { pattern: "\\.(?:jpe?g|png|webp|gif|avif)$", yes: ["photo.final.jpeg"], no: ["photo.png.exe"], note: "Use it with the i flag to take .JPG as well." },
	"HTML tag": { pattern: "<\\/?[A-Za-z][^\\s>\\/]*(?:\"[^\"]*\"|'[^']*'|[^'\">])*>", yes: ['<a href="x">b</a>'], no: ["a < b"], note: "Good for a quick search. To read or clean HTML, use a parser." },
	"Repeated word": { pattern: "\\b(\\w+)\\s+\\1\\b", yes: ["the the cat"], no: ["the cat"], note: "Finds typing slips. \\w covers only the letters a to z." },
	"Spaces at the end of a line": { pattern: "[ \\t]+$", yes: ["word  "], no: ["word"], note: "Use it with the g and m flags and replace with nothing." },
	"Strong password": { pattern: "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{12,}$", yes: ["Correct-Horse-7x"], no: ["password1234"], note: "Current NIST advice prefers length over required signs: ^.{15,64}$ is enough there." },
};

export function showPattern(name: string): string {
	const { pattern, yes, no, note } = PATTERNS[name];
	return `${pattern}\n\nMatches: ${yes.join("   ")}\nDoes not match: ${no.join("   ")}\n${note}`;
}
