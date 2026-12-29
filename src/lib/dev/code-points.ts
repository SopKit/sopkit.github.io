/** Text to Unicode code points and back. */

export const CODE_POINT_FORMATS = ["U+0041", "Decimal", "JavaScript escapes", "HTML references", "UTF-8 bytes", "UTF-16 code units"];

const hex = (value: number, width: number) => value.toString(16).toUpperCase().padStart(width, "0");

export function encodeCodePoint(char: string, format: string): string {
	const code = char.codePointAt(0) as number;
	switch (format) {
		case "Decimal":
			return String(code);
		case "JavaScript escapes":
			return code > 0xffff ? `\\u{${code.toString(16).toUpperCase()}}` : `\\u${hex(code, 4)}`;
		case "HTML references":
			return `&#x${code.toString(16).toUpperCase()};`;
		case "UTF-8 bytes":
			return Array.from(new TextEncoder().encode(char), (byte) => hex(byte, 2)).join(" ");
		case "UTF-16 code units":
			return char.split("").map((unit) => hex(unit.charCodeAt(0), 4)).join(" ");
		default:
			return `U+${hex(code, 4)}`;
	}
}

export function textToCodePoints(text: string, format = CODE_POINT_FORMATS[0], perLine = false): string {
	const visible = (char: string) => ({ " ": "space", "\n": "line feed", "\t": "tab", "\r": "carriage return", "\u200d": "zero width joiner", "\ufe0f": "variation selector 16", "\u00a0": "no-break space" })[char] ?? char;
	const items = Array.from(text, (char) => {
		const code = encodeCodePoint(char, format);
		return perLine ? `${code}  ${visible(char)}` : code;
	});
	const tight = format === "JavaScript escapes" || format === "HTML references";
	return items.join(perLine ? "\n" : tight ? "" : " ");
}

const TOKEN = /U\+([0-9a-f]{1,6})|\\u\{([0-9a-f]{1,6})\}|\\u([0-9a-f]{4})|&#x([0-9a-f]{1,6});?|&#(\d{1,7});?|0x([0-9a-f]{1,6})|([0-9a-f]{1,6})(?![0-9a-z])/iy;

export function codePointsToText(input: string): string {
	const codes: number[] = [];
	for (let i = 0; i < input.length; ) {
		const gap = /[\s,;]+/y;
		gap.lastIndex = i;
		const space = gap.exec(input);
		if (space) {
			i += space[0].length;
			continue;
		}
		TOKEN.lastIndex = i;
		const match = TOKEN.exec(input);
		if (!match) {
			const word = input.slice(i).split(/[\s,;]/)[0].slice(0, 20);
			throw new Error(`Cannot read “${word}”. Write code points as U+0041, 0x41, \\u0041, &#65; or plain hex such as 1F310.`);
		}
		const [, u, brace, short, htmlHex, htmlDecimal, zeroX, plain] = match;
		codes.push(htmlDecimal ? Number(htmlDecimal) : Number.parseInt(u ?? brace ?? short ?? htmlHex ?? zeroX ?? plain, 16));
		i += match[0].length;
	}
	let text = "";
	for (let i = 0; i < codes.length; i++) {
		const code = codes[i];
		const label = `U+${hex(code, 4)}`;
		if (code > 0x10ffff) throw new Error(`${label} is above U+10FFFF, the last Unicode code point.`);
		if (code >= 0xd800 && code <= 0xdbff && codes[i + 1] >= 0xdc00 && codes[i + 1] <= 0xdfff) {
			text += String.fromCharCode(code, codes[++i]);
			continue;
		}
		if (code >= 0xd800 && code <= 0xdfff) {
			throw new Error(`${label} is half of a UTF-16 surrogate pair and is not a character by itself. Enter the high half (D800–DBFF) followed by the low half (DC00–DFFF).`);
		}
		text += String.fromCodePoint(code);
	}
	return text;
}

export const CODE_POINT_MODES = ["Text to code points", "Code points to text"];

export function runCodePoints({ input, mode, format, perLine }: { input: string; mode: string; format: string; perLine: boolean }) {
	if (!input) throw new Error("Enter some text or code points.");
	if (mode === CODE_POINT_MODES[1]) return [{ name: "Text", text: codePointsToText(input) }];
	const count = Array.from(input).length;
	return [{ name: `${count} code point${count === 1 ? "" : "s"}`, text: textToCodePoints(input, format, perLine) }];
}
