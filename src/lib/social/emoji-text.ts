/** Emoji decoration and letters made of emoji. */
import { splitGraphemes } from "@/lib/text/platform-length";

export type EmojiStyle = "big" | "tiles" | "between" | "swap" | "sides" | "border" | "letters";

/** Five rows of five. 1 is a drawn cell. */
const GLYPHS: Record<string, string> = {
	A: "01110 10001 11111 10001 10001", B: "11110 10001 11110 10001 11110", C: "01111 10000 10000 10000 01111", D: "11110 10001 10001 10001 11110",
	E: "11111 10000 11110 10000 11111", F: "11111 10000 11110 10000 10000", G: "01111 10000 10011 10001 01111", H: "10001 10001 11111 10001 10001",
	I: "11111 00100 00100 00100 11111", J: "00111 00010 00010 10010 01100", K: "10010 10100 11000 10100 10010", L: "10000 10000 10000 10000 11111",
	M: "10001 11011 10101 10001 10001", N: "10001 11001 10101 10011 10001", O: "01110 10001 10001 10001 01110", P: "11110 10001 11110 10000 10000",
	Q: "01110 10001 10101 10010 01101", R: "11110 10001 11110 10010 10001", S: "01111 10000 01110 00001 11110", T: "11111 00100 00100 00100 00100",
	U: "10001 10001 10001 10001 01110", V: "10001 10001 10001 01010 00100", W: "10001 10001 10101 11011 10001", X: "10001 01010 00100 01010 10001",
	Y: "10001 01010 00100 00100 00100", Z: "11111 00010 00100 01000 11111",
	"0": "01110 10011 10101 11001 01110", "1": "00100 01100 00100 00100 01110", "2": "11110 00001 01110 10000 11111", "3": "11110 00001 01110 00001 11110",
	"4": "10010 10010 11111 00010 00010", "5": "11111 10000 11110 00001 11110", "6": "01110 10000 11110 10001 01110", "7": "11111 00001 00010 00100 00100",
	"8": "01110 10001 01110 10001 01110", "9": "01110 10001 01111 00001 01110",
	"!": "00100 00100 00100 00000 00100", "?": "01110 00001 00110 00000 00100", "+": "00000 00100 01110 00100 00000", "-": "00000 00000 01110 00000 00000",
	"&": "01100 10010 01101 10010 01101", "#": "01010 11111 01010 11111 01010", "<": "00010 00100 01000 00100 00010", ">": "01000 00100 00010 00100 01000",
};
/** A heart, for names and pairs: "A ♥ B". */
const HEART = "01010 11111 11111 01110 00100";

export const BIG_MAX = 24;

export interface BigText {
	text: string;
	skipped: string[];
}

/** Draws each letter on a 5 by 5 grid. Letters stand side by side, a few in a row, because a chat window is narrow. */
export function bigLetters(value: string, filled: string, empty: string, perRow: number): BigText {
	const skipped = new Set<string>();
	const blocks: string[][] = [];
	const words = value.trim().split(/\s+/).filter(Boolean);
	for (const word of words) {
		const letters: string[][] = [];
		for (const character of splitGraphemes(word.normalize("NFD").replace(/\p{M}/gu, (mark) => (mark === "\uFE0F" ? mark : "")).toUpperCase())) {
			const glyph = /^[♥❤]\uFE0F?$/u.test(character) ? HEART : GLYPHS[character];
			if (glyph) letters.push(glyph.split(" "));
			else skipped.add(character);
		}
		for (let from = 0; from < letters.length; from += perRow) {
			const group = letters.slice(from, from + perRow);
			blocks.push(
				Array.from({ length: 5 }, (_, row) =>
					group
						.map((glyph) => [...glyph[row]].map((cell) => (cell === "1" ? filled : empty)).join(""))
						.join(empty),
				),
			);
		}
	}
	return { text: blocks.map((rows) => rows.join("\n")).join("\n\n"), skipped: [...skipped] };
}

/** S becomes 🇸. The space between keeps two letters from turning into a flag. */
export function letterTiles(value: string): string {
	return value
		.split("\n")
		.map((line) =>
			splitGraphemes(line)
				.map((character) => {
					const letter = character.normalize("NFD").charAt(0).toUpperCase();
					if (/^[A-Z]$/.test(letter)) return String.fromCodePoint(0x1f1e6 + letter.charCodeAt(0) - 65);
					if (/^[0-9#*]$/.test(character)) return `${character}\uFE0F\u20E3`;
					if (character === "!") return "❗";
					if (character === "?") return "❓";
					return character === " " ? " " : character;
				})
				.join(" "),
		)
		.join("\n");
}

export function betweenWords(value: string, emoji: string, atEnd: boolean): string {
	return value
		.split("\n")
		.map((line) => {
			const words = line.trim().split(/\s+/).filter(Boolean);
			return words.length ? words.join(` ${emoji} `) + (atEnd ? ` ${emoji}` : "") : "";
		})
		.join("\n");
}

export function betweenLetters(value: string, emoji: string): string {
	return value
		.split("\n")
		.map((line) =>
			line
				.trim()
				.split(/\s+/)
				.filter(Boolean)
				.map((word) => splitGraphemes(word).join(emoji))
				.join("  "),
		)
		.join("\n");
}

export function onSides(value: string, emoji: string): string {
	return value
		.split("\n")
		.map((line) => (line.trim() ? `${emoji} ${line.trim()} ${emoji}` : ""))
		.join("\n");
}

export function withBorder(value: string, emoji: string, width: number): string {
	const row = emoji.repeat(width);
	return `${row}\n${value.trim()}\n${row}`;
}

const DICTIONARY: Record<string, string> = {
	love: "❤️", heart: "❤️", like: "👍", happy: "😊", smile: "😄", laugh: "😂", funny: "😂", sad: "😢", cry: "😭", angry: "😠", tired: "😴", sleep: "😴", kiss: "😘",
	fire: "🔥", hot: "🔥", lit: "🔥", cold: "🥶", snow: "❄️", rain: "🌧️", sun: "☀️", sunny: "☀️", summer: "☀️", moon: "🌙", night: "🌙", star: "⭐", rainbow: "🌈", flower: "🌸", tree: "🌳", plant: "🌱",
	cool: "😎", cat: "🐱", dog: "🐶", bird: "🐦", fish: "🐟", horse: "🐴", money: "💰", cash: "💵", rich: "🤑", sale: "🏷️", shop: "🛍️", buy: "🛒",
	rocket: "🚀", launch: "🚀", computer: "💻", laptop: "💻", code: "💻", phone: "📱", call: "📞", email: "📧", mail: "📧", link: "🔗", photo: "📸", camera: "📷", video: "🎥", music: "🎵", song: "🎶", dance: "💃", art: "🎨", movie: "🎬",
	student: "🎓", school: "🏫", study: "📚", book: "📚", read: "📖", write: "✍️", learn: "🧠", brain: "🧠", idea: "💡", project: "🛠️", tool: "🔧", build: "🔨", work: "💼", job: "💼", office: "🏢", home: "🏠", house: "🏠",
	fast: "⚡", quick: "⚡", secure: "🔒", lock: "🔒", key: "🔑", party: "🎉", celebrate: "🥳", birthday: "🎂", cake: "🍰", gift: "🎁", game: "🎮", win: "🏆", winner: "🏆", football: "⚽", cricket: "🏏", basketball: "🏀",
	coffee: "☕", tea: "🍵", pizza: "🍕", burger: "🍔", food: "🍽️", dinner: "🍽️", lunch: "🥗", breakfast: "🍳", bread: "🍞", beer: "🍺", wine: "🍷", water: "💧", apple: "🍎",
	gym: "💪", fitness: "💪", strong: "💪", run: "🏃", walk: "🚶", bike: "🚲", car: "🚗", bus: "🚌", train: "🚆", plane: "✈️", flight: "✈️", travel: "✈️", beach: "🏖️", mountain: "⛰️", map: "🗺️", world: "🌍", earth: "🌍",
	time: "⏰", clock: "⏰", today: "📅", tomorrow: "📅", date: "📅", warning: "⚠️", alert: "🚨", stop: "🛑", yes: "✅", check: "✅", no: "❌", question: "❓", secret: "🤫", clap: "👏", thanks: "🙏", please: "🙏", eyes: "👀", look: "👀", skull: "💀", dead: "💀", flag: "🚩", peace: "✌️", magic: "✨", new: "🆕", free: "🆓", baby: "👶", friend: "🧑‍🤝‍🧑", family: "👪", king: "👑", queen: "👑",
};
export const DICTIONARY_SIZE = Object.keys(DICTIONARY).length;

/** The emoji of a word: as written, then without a plural or verb ending. */
function emojiFor(word: string): string | undefined {
	const small = word.toLowerCase();
	const has = (key: string) => (Object.prototype.hasOwnProperty.call(DICTIONARY, key) ? DICTIONARY[key] : undefined);
	const y = small.endsWith("ies") ? has(`${small.slice(0, -3)}y`) : undefined;
	return has(small) ?? y ?? (small.length > 3 ? (has(small.replace(/s$/, "")) ?? has(small.replace(/es$/, ""))) : undefined);
}

export function swapWords(value: string, replace: boolean): { text: string; matches: number } {
	let matches = 0;
	const text = value.replace(/\p{L}+/gu, (word) => {
		const emoji = emojiFor(word);
		if (!emoji) return word;
		matches++;
		return replace ? emoji : `${word} ${emoji}`;
	});
	return { text, matches };
}
