/** Characters that cannot be seen on screen but break code, searches and imports. */

interface Hidden {
	name: string;
	code: string;
	/** Shown in place of the character. */
	mark: string;
}

const SPACES: Record<string, Hidden> = {
	" ": { name: "Space", code: "U+0020", mark: "·" },
	"\t": { name: "Tab", code: "U+0009", mark: "→\t" },
	"\r": { name: "Carriage return", code: "U+000D", mark: "␍" },
	"\n": { name: "Line feed", code: "U+000A", mark: "↵\n" },
	"\u00a0": { name: "No-break space", code: "U+00A0", mark: "⍽" },
	"\u202f": { name: "Narrow no-break space", code: "U+202F", mark: "[NNBSP]" },
	"\u3000": { name: "Ideographic space", code: "U+3000", mark: "[IDSP]" },
	"\u2002": { name: "En space", code: "U+2002", mark: "[ENSP]" },
	"\u2003": { name: "Em space", code: "U+2003", mark: "[EMSP]" },
	"\u2009": { name: "Thin space", code: "U+2009", mark: "[THSP]" },
	"\u200a": { name: "Hair space", code: "U+200A", mark: "[HSP]" },
	"\u200b": { name: "Zero-width space", code: "U+200B", mark: "[ZWSP]" },
	"\u200c": { name: "Zero-width non-joiner", code: "U+200C", mark: "[ZWNJ]" },
	"\u200d": { name: "Zero-width joiner", code: "U+200D", mark: "[ZWJ]" },
	"\u2060": { name: "Word joiner", code: "U+2060", mark: "[WJ]" },
	"\ufeff": { name: "Byte order mark", code: "U+FEFF", mark: "[BOM]" },
	"\u00ad": { name: "Soft hyphen", code: "U+00AD", mark: "[SHY]" },
	"\u200e": { name: "Left-to-right mark", code: "U+200E", mark: "[LRM]" },
	"\u200f": { name: "Right-to-left mark", code: "U+200F", mark: "[RLM]" },
	"\u2028": { name: "Line separator", code: "U+2028", mark: "[LSEP]\n" },
	"\u2029": { name: "Paragraph separator", code: "U+2029", mark: "[PSEP]\n" },
};

const HIDDEN = /[\p{Z}\p{Cc}\p{Cf}]/gu;

function describe(character: string): Hidden {
	const known = SPACES[character];
	if (known) return known;
	const code = `U+${(character.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0")}`;
	return { name: /\p{Zs}/u.test(character) ? "Other space" : /\p{Cc}/u.test(character) ? "Control character" : "Format character", code, mark: `[${code}]` };
}

export interface HiddenCount extends Hidden {
	count: number;
	/** Line of the first one. */
	line: number;
}

export function showWhitespace(text: string): { text: string; found: HiddenCount[]; trailing: number[] } {
	const found = new Map<string, HiddenCount>();
	let line = 1;
	const shown = text.replace(HIDDEN, (character) => {
		const hidden = describe(character);
		const known = found.get(character);
		if (known) known.count++;
		else found.set(character, { ...hidden, count: 1, line });
		if (character === "\n") line++;
		return hidden.mark;
	});
	const trailing = text.split(/\r?\n/).flatMap((row, index) => (/[^\S\r\n]$/u.test(row) ? [index + 1] : []));
	return { text: shown, found: [...found.values()], trailing };
}
