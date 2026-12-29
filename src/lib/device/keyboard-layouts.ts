/**
 * On-screen keyboards for the keyboard tester. Keys are identified by
 * KeyboardEvent.code, which names the physical position and not the letter, so
 * one drawing fits QWERTY, AZERTY and QWERTZ boards.
 */

export interface KeyCap {
	code: string;
	label: string;
	/** Width in key units; a letter key is 1. */
	width: number;
	/** What to call the key in a sentence. */
	name: string;
}

/** An empty stretch of the board, or a key that browsers never see (`label`). */
export interface KeyGap {
	gap: number;
	label?: string;
}

/** Two half-height keys on top of each other: the up and down arrows of a laptop. */
export interface KeyStack {
	stack: [KeyCap, KeyCap];
	width: number;
}

export type RowItem = KeyCap | KeyGap | KeyStack;

export interface KeyBlock {
	id: "main" | "navigation" | "numpad";
	name: string;
	units: number;
	rows: RowItem[][];
}

export type LayoutId = "windows-full" | "windows-laptop" | "mac-full" | "mac-laptop";

export interface KeyboardLayout {
	id: LayoutId;
	name: string;
	blocks: KeyBlock[];
}

const NAMES: Record<string, string> = {
	Escape: "Esc",
	Backquote: "Backquote (`)",
	Minus: "Minus",
	Equal: "Equals",
	Backspace: "Backspace",
	BracketLeft: "Left bracket",
	BracketRight: "Right bracket",
	Backslash: "Backslash",
	IntlBackslash: "Key between left Shift and Z",
	Semicolon: "Semicolon",
	Quote: "Quote",
	Comma: "Comma",
	Period: "Full stop",
	Slash: "Slash",
	Space: "Space",
	CapsLock: "Caps Lock",
	ShiftLeft: "Left Shift",
	ShiftRight: "Right Shift",
	ControlLeft: "Left Ctrl",
	ControlRight: "Right Ctrl",
	AltLeft: "Left Alt",
	AltRight: "Right Alt",
	MetaLeft: "Left Windows key",
	MetaRight: "Right Windows key",
	ContextMenu: "Menu",
	ArrowUp: "Up arrow",
	ArrowDown: "Down arrow",
	ArrowLeft: "Left arrow",
	ArrowRight: "Right arrow",
	PrintScreen: "Print Screen",
	ScrollLock: "Scroll Lock",
	Pause: "Pause",
	Insert: "Insert",
	Delete: "Delete",
	Home: "Home",
	End: "End",
	PageUp: "Page Up",
	PageDown: "Page Down",
	NumLock: "Num Lock",
	NumpadDivide: "Numpad divide",
	NumpadMultiply: "Numpad multiply",
	NumpadSubtract: "Numpad minus",
	NumpadAdd: "Numpad plus",
	NumpadDecimal: "Numpad decimal point",
	NumpadEnter: "Numpad Enter",
	NumpadEqual: "Numpad equals",
};

const MAC_NAMES: Record<string, string> = {
	ControlLeft: "Left Control",
	ControlRight: "Right Control",
	AltLeft: "Left Option",
	AltRight: "Right Option",
	MetaLeft: "Left Command",
	MetaRight: "Right Command",
	Backspace: "Delete",
	Delete: "Forward delete",
	Enter: "Return",
	NumLock: "Clear",
};

/** A readable name for any code, including keys that are not on a drawing. */
export function keyName(code: string, mac = false): string {
	const special = (mac && MAC_NAMES[code]) || NAMES[code];
	if (special) return special;
	const letter = /^Key([A-Z])$/.exec(code);
	if (letter) return letter[1];
	const digit = /^(Digit|Numpad)(\d)$/.exec(code);
	if (digit) return digit[1] === "Numpad" ? `Numpad ${digit[2]}` : digit[2];
	return code.replace(/([a-z])([A-Z])/g, "$1 $2");
}

export const isKeyGap = (item: RowItem): item is KeyGap => "gap" in item;
export const isKeyStack = (item: RowItem): item is KeyStack => "stack" in item;

/** Row notation: "Code|label|width" with optional label and width, "_|width|label" for a gap, "a&b" for a stack. */
function row(text: string, mac: boolean): RowItem[] {
	const cap = (token: string): KeyCap => {
		const [code, label, width] = token.split("|");
		const plain = /^(?:Key|Digit|Numpad)([A-Z0-9])$/.exec(code)?.[1];
		return { code, label: label || plain || code, width: Number(width || 1), name: keyName(code, mac) };
	};
	return text
		.trim()
		.split(/\s+/)
		.map((token): RowItem => {
			if (token.startsWith("_|")) {
				const [, width, label] = token.split("|");
				return label ? { gap: Number(width), label } : { gap: Number(width) };
			}
			if (token.includes("&")) {
				const [upper, lower] = token.split("&").map(cap);
				return { stack: [upper, lower], width: 1 };
			}
			return cap(token);
		});
}

const DIGITS = "Backquote|` Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus|- Equal|=";
const TOP = "KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft|[ BracketRight|]";
const HOME = "KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon|; Quote|'";
const BOTTOM = "KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma|, Period|. Slash|/";

function functionKeys(width: number, spaced: boolean): string {
	const keys = Array.from({ length: 12 }, (_, i) => `F${i + 1}|F${i + 1}|${width}`);
	if (!spaced) return keys.join(" ");
	return `${keys.slice(0, 4).join(" ")} _|0.5 ${keys.slice(4, 8).join(" ")} _|0.5 ${keys.slice(8).join(" ")}`;
}

/**
 * The letter block shared by every board: 15 units wide. `iso` is the European
 * shape: an extra key beside left Shift, and Backslash next to a tall Enter.
 */
function letters(mac: boolean, iso: boolean): string[] {
	return [
		`${DIGITS} Backspace|${mac ? "delete" : "Back"}|2`,
		`Tab|${mac ? "tab" : "Tab"}|1.5 ${TOP} ${iso ? "_|1.5" : "Backslash|\\|1.5"}`,
		`CapsLock|${mac ? "caps" : "Caps"}|1.75 ${HOME} ${iso ? "Backslash|\\ " : ""}Enter|${mac ? "return" : "Enter"}|${iso ? 1.25 : 2.25}`,
		`${iso ? `ShiftLeft|${mac ? "shift" : "Shift"}|1.25 IntlBackslash|<` : `ShiftLeft|${mac ? "shift" : "Shift"}|2.25`} ${BOTTOM} ShiftRight|${mac ? "shift" : "Shift"}|2.75`,
	];
}

const NUMPAD_WINDOWS = [
	"NumLock|Num NumpadDivide|/ NumpadMultiply|* NumpadSubtract|-",
	"Numpad7 Numpad8 Numpad9 NumpadAdd|+",
	"Numpad4 Numpad5 Numpad6 _|1",
	"Numpad1 Numpad2 Numpad3 NumpadEnter|Ent",
	"Numpad0|0|2 NumpadDecimal|. _|1",
];

const NUMPAD_MAC = [
	"NumLock|clr NumpadEqual|= NumpadDivide|/ NumpadMultiply|*",
	"Numpad7 Numpad8 Numpad9 NumpadSubtract|-",
	"Numpad4 Numpad5 Numpad6 NumpadAdd|+",
	"Numpad1 Numpad2 Numpad3 NumpadEnter|ent",
	"Numpad0|0|2 NumpadDecimal|. _|1",
];

function block(id: KeyBlock["id"], name: string, units: number, rows: string[], mac: boolean): KeyBlock {
	return { id, name, units, rows: rows.map((text) => row(text, mac)) };
}

export function buildLayout(id: LayoutId, iso = false): KeyboardLayout {
	switch (id) {
		case "windows-full":
			return {
				id,
				name: "Windows, full size",
				blocks: [
					block("main", "Main keys", 15, [
						`Escape|Esc _|1 ${functionKeys(1, true)}`,
						...letters(false, iso),
						"ControlLeft|Ctrl|1.25 MetaLeft|Win|1.25 AltLeft|Alt|1.25 Space|Space|6.25 AltRight|Alt|1.25 MetaRight|Win|1.25 ContextMenu|Menu|1.25 ControlRight|Ctrl|1.25",
					], false),
					block("navigation", "Navigation keys", 3, [
						"PrintScreen|Prt ScrollLock|Scr Pause|Pau",
						"Insert|Ins Home|Hom PageUp|PgU",
						"Delete|Del End|End PageDown|PgD",
						"_|3",
						"_|1 ArrowUp|↑ _|1",
						"ArrowLeft|← ArrowDown|↓ ArrowRight|→",
					], false),
					block("numpad", "Number pad", 4, ["_|4", ...NUMPAD_WINDOWS], false),
				],
			};
		case "windows-laptop":
			return {
				id,
				name: "Windows laptop",
				blocks: [
					block("main", "Main keys", 15, [
						`Escape|Esc ${functionKeys(1, false)} PrintScreen|Prt Delete|Del`,
						...letters(false, iso),
						"ControlLeft|Ctrl|1.5 _|1|Fn MetaLeft|Win AltLeft|Alt Space|Space|5.5 AltRight|Alt ControlRight|Ctrl ArrowLeft|← ArrowUp|↑&ArrowDown|↓ ArrowRight|→",
					], false),
				],
			};
		case "mac-full":
			return {
				id,
				name: "Mac, full size",
				blocks: [
					block("main", "Main keys", 15, [
						`Escape|esc|1.8 ${functionKeys(1.1, false)}`,
						...letters(true, iso),
						"ControlLeft|⌃|1.5 AltLeft|⌥|1.25 MetaLeft|⌘|1.5 Space|space|6.5 MetaRight|⌘|1.5 AltRight|⌥|1.25 ControlRight|⌃|1.5",
					], true),
					block("navigation", "Navigation keys", 3, [
						"F13|F13 F14|F14 F15|F15",
						"_|1|fn Home|↖ PageUp|⇞",
						"Delete|⌦ End|↘ PageDown|⇟",
						"_|3",
						"_|1 ArrowUp|↑ _|1",
						"ArrowLeft|← ArrowDown|↓ ArrowRight|→",
					], true),
					block("numpad", "Number pad", 4, ["F16|F16 F17|F17 F18|F18 F19|F19", ...NUMPAD_MAC], true),
				],
			};
		default:
			return {
				id: "mac-laptop",
				name: "MacBook",
				blocks: [
					block("main", "Main keys", 15, [
						`Escape|esc|1.8 ${functionKeys(1.1, false)}`,
						...letters(true, iso),
						"_|1|fn ControlLeft|⌃ AltLeft|⌥ MetaLeft|⌘|1.25 Space|space|5.5 MetaRight|⌘|1.25 AltRight|⌥ ArrowLeft|← ArrowUp|↑&ArrowDown|↓ ArrowRight|→",
					], true),
				],
			};
	}
}

export const LAYOUT_OPTIONS: { id: LayoutId; name: string }[] = (["windows-full", "windows-laptop", "mac-full", "mac-laptop"] as const).map((id) => ({
	id,
	name: buildLayout(id).name,
}));

export function layoutKeys(layout: KeyboardLayout): KeyCap[] {
	return layout.blocks.flatMap((b) => b.rows.flatMap((r) => r.flatMap((item) => (isKeyGap(item) ? [] : isKeyStack(item) ? item.stack : [item]))));
}

/** Width of a row in key units. Every row of a block must add up to the block's own width. */
export function rowUnits(items: RowItem[]): number {
	return items.reduce((sum, item) => sum + (isKeyGap(item) ? item.gap : item.width), 0);
}
