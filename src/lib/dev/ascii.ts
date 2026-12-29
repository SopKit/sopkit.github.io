/** The 128 characters of ASCII with the names used in ANSI X3.4 / RFC 20 and Unicode. */

const CONTROL: [string, string, string?][] = [
	["NUL", "Null", "\\0"],
	["SOH", "Start of heading"],
	["STX", "Start of text"],
	["ETX", "End of text (Ctrl+C in a terminal)"],
	["EOT", "End of transmission (Ctrl+D)"],
	["ENQ", "Enquiry"],
	["ACK", "Acknowledge"],
	["BEL", "Bell", "\\a"],
	["BS", "Backspace", "\\b"],
	["HT", "Horizontal tab", "\\t"],
	["LF", "Line feed, the Unix line end", "\\n"],
	["VT", "Vertical tab", "\\v"],
	["FF", "Form feed", "\\f"],
	["CR", "Carriage return, first half of the Windows line end", "\\r"],
	["SO", "Shift out"],
	["SI", "Shift in"],
	["DLE", "Data link escape"],
	["DC1", "Device control 1 (XON)"],
	["DC2", "Device control 2"],
	["DC3", "Device control 3 (XOFF)"],
	["DC4", "Device control 4"],
	["NAK", "Negative acknowledge"],
	["SYN", "Synchronous idle"],
	["ETB", "End of transmission block"],
	["CAN", "Cancel"],
	["EM", "End of medium"],
	["SUB", "Substitute (Ctrl+Z)"],
	["ESC", "Escape, starts ANSI colour codes", "\\e"],
	["FS", "File separator"],
	["GS", "Group separator"],
	["RS", "Record separator"],
	["US", "Unit separator"],
];

const PUNCTUATION: Record<string, string> = {
	" ": "Space", "!": "Exclamation mark", '"': "Double quote", "#": "Number sign, hash", $: "Dollar sign", "%": "Percent sign",
	"&": "Ampersand", "'": "Apostrophe, single quote", "(": "Left parenthesis", ")": "Right parenthesis", "*": "Asterisk",
	"+": "Plus sign", ",": "Comma", "-": "Hyphen, minus", ".": "Full stop, period", "/": "Slash", ":": "Colon", ";": "Semicolon",
	"<": "Less-than sign", "=": "Equals sign", ">": "Greater-than sign", "?": "Question mark", "@": "At sign",
	"[": "Left square bracket", "\\": "Backslash", "]": "Right square bracket", "^": "Caret, circumflex", _: "Underscore",
	"`": "Backtick, grave accent", "{": "Left curly bracket", "|": "Vertical bar, pipe", "}": "Right curly bracket", "~": "Tilde",
};
const DIGITS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

export type AsciiGroup = "control" | "punctuation" | "digit" | "uppercase" | "lowercase";
export interface AsciiRow {
	code: number;
	/** What to show: the character itself, or the abbreviation of a control code. */
	symbol: string;
	name: string;
	group: AsciiGroup;
	hex: string;
	octal: string;
	binary: string;
	html: string;
	escape: string;
	/** Caret notation: the Ctrl key combination that sends a control code. */
	ctrl: string;
}

export const ASCII_ROWS: AsciiRow[] = Array.from({ length: 128 }, (_, code) => {
	const char = String.fromCharCode(code);
	const control = code < 32 ? CONTROL[code] : code === 127 ? (["DEL", "Delete"] as [string, string, string?]) : null;
	const group: AsciiGroup = control ? "control" : /\d/.test(char) ? "digit" : /[A-Z]/.test(char) ? "uppercase" : /[a-z]/.test(char) ? "lowercase" : "punctuation";
	const named: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
	return {
		code,
		symbol: control ? control[0] : code === 32 ? "SP" : char,
		name: control ? control[1] : group === "digit" ? `Digit ${DIGITS[Number(char)]}` : group === "uppercase" ? `Capital ${char}` : group === "lowercase" ? `Small ${char}` : PUNCTUATION[char],
		group,
		hex: code.toString(16).toUpperCase().padStart(2, "0"),
		octal: code.toString(8).padStart(3, "0"),
		binary: code.toString(2).padStart(8, "0"),
		// HTML has no usable reference for most control codes.
		html: control && ![9, 10].includes(code) ? "" : (named[char] ?? `&#${code};`),
		escape: control?.[2] ?? "",
		ctrl: control ? `^${String.fromCharCode(code ^ 64)}` : "",
	};
});

/** Match a character, a name, or a code: 65, 0x41, 0b1000001, \n, ^C, esc. */
export function searchAscii(query: string, rows: AsciiRow[] = ASCII_ROWS): AsciiRow[] {
	if (query === "") return rows;
	// One character looks up that character, so a space or a digit works too.
	if (query.length === 1) return rows.filter((row) => row.code === query.charCodeAt(0) || (/\d/.test(query) && row.code === Number(query)));
	const text = query.trim();
	if (!text) return rows.filter((row) => row.code === 32);
	const prefixed = /^(?:0x|\\x|u\+)([0-9a-f]{1,4})$/i.exec(text)?.[1];
	if (prefixed) return rows.filter((row) => row.code === Number.parseInt(prefixed, 16));
	const binary = /^(?:0b)?([01]{7,8})$/.exec(text)?.[1];
	if (binary) return rows.filter((row) => row.code === Number.parseInt(binary, 2));
	const octal = /^(?:0o|\\)([0-7]{2,3})$/i.exec(text)?.[1];
	if (octal) return rows.filter((row) => row.code === Number.parseInt(octal, 8));
	if (/^\d+$/.test(text)) return rows.filter((row) => row.code === Number(text));
	const exact = rows.filter((row) => row.escape === text || row.ctrl.toLowerCase() === text.toLowerCase() || row.html === text || row.symbol.toLowerCase() === text.toLowerCase());
	if (exact.length && !/^[a-z]{3,}$/i.test(text)) return exact;
	const needle = text.toLowerCase();
	const named = rows.filter((row) => row.name.toLowerCase().includes(needle));
	return [...new Set([...exact, ...named])];
}
