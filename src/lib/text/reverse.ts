/** Turns text around: letters, words or lines. Characters are whole graphemes, so accents and emoji survive. */

import { splitGraphemes } from "./platform-length";

export type ReverseMode = "letters" | "words" | "inside" | "lines";

const flip = (text: string) => splitGraphemes(text).reverse().join("");

/** Words change places; the spaces between them stay where they are. */
function flipWords(line: string): string {
	const parts = line.split(/(\s+)/);
	const words = parts.filter((part) => part && !/^\s/.test(part)).reverse();
	return parts.map((part) => (part && !/^\s/.test(part) ? words.shift() : part)).join("");
}

export function reverseText(text: string, mode: ReverseMode, wholeText = false): string {
	const lines = text.split(/\r\n|\r|\n/);
	switch (mode) {
		case "lines":
			// The line break at the end closes the last line, so it stays at the end.
			return lines.length > 1 && lines[lines.length - 1] === "" ? `${lines.slice(0, -1).reverse().join("\n")}\n` : lines.reverse().join("\n");
		case "inside":
			return lines.map((line) => line.replace(/\S+/g, flip)).join("\n");
		case "words": {
			const turned = lines.map(flipWords);
			return (wholeText ? turned.reverse() : turned).join("\n");
		}
		case "letters": {
			const turned = lines.map(flip);
			return (wholeText ? turned.reverse() : turned).join("\n");
		}
	}
}

/** True when the letters and digits read the same from both ends, as in "Was it a car or a cat I saw?". */
export function isPalindrome(text: string): boolean {
	const letters = splitGraphemes(text.normalize("NFD").toLowerCase()).filter((character) => /[\p{L}\p{N}]/u.test(character)).map((character) => character.replace(/(?<=\p{Script=Latin})\p{M}+/gu, ""));
	return letters.length > 2 && letters.every((letter, i) => letter === letters[letters.length - 1 - i]);
}
