/**
 * State of the keyboard tester: which keys are down, which have worked, and
 * which look faulty. Pure, so the browser quirks below can be tested.
 */

export interface KeyInput {
	type: "down" | "up";
	code: string;
	key: string;
	repeat: boolean;
	/** Milliseconds from any fixed start. */
	at: number;
	shift: boolean;
	ctrl: boolean;
	alt: boolean;
	meta: boolean;
	/** True on macOS, where a few events never arrive. */
	mac: boolean;
}

export interface HeldKey {
	code: string;
	since: number;
}

export interface KeyLogEntry {
	id: number;
	code: string;
	key: string;
	/** Time from the press to the release; null while the key is down or when one side was not reported. */
	heldMs: number | null;
	/** Time since the previous press of the same key; null for the first. */
	gapMs: number | null;
	chatter: boolean;
}

export interface KeyboardState {
	held: HeldKey[];
	/** Presses per code. A key counts as working after one press. */
	presses: Record<string, number>;
	lastDown: Record<string, number>;
	/** Presses that came too soon after the one before to be a finger. */
	chatter: Record<string, number>;
	/** The character each letter or symbol key typed without modifiers. */
	typed: Record<string, string>;
	mostHeld: number;
	mostHeldCodes: string[];
	log: KeyLogEntry[];
	nextId: number;
}

/** Two presses of one key closer than this are read as a bouncing contact. */
export const CHATTER_MS = 50;
/** A key down for this long is worth a warning. */
export const STUCK_MS = 6000;
export const LOG_LIMIT = 25;

export const EMPTY_KEYBOARD_STATE: KeyboardState = {
	held: [],
	presses: {},
	lastDown: {},
	chatter: {},
	typed: {},
	mostHeld: 0,
	mostHeldCodes: [],
	log: [],
	nextId: 1,
};

const MODIFIERS: { test: (input: KeyInput) => boolean; codes: string[] }[] = [
	{ test: (i) => i.shift, codes: ["ShiftLeft", "ShiftRight"] },
	{ test: (i) => i.ctrl, codes: ["ControlLeft", "ControlRight"] },
	{ test: (i) => i.alt, codes: ["AltLeft", "AltRight"] },
	{ test: (i) => i.meta, codes: ["MetaLeft", "MetaRight"] },
];

const isMeta = (code: string) => code === "MetaLeft" || code === "MetaRight";
const isModifier = (code: string) => MODIFIERS.some((m) => m.codes.includes(code));

/**
 * Drops keys the event itself proves are up. Browsers lose releases in a few
 * places: two Shift keys on Windows, and every other key while Command is down
 * on a Mac. Without this the page would report healthy keys as stuck.
 */
function reconcile(held: HeldKey[], input: KeyInput): HeldKey[] {
	return held.filter((key) => {
		const group = MODIFIERS.find((m) => m.codes.includes(key.code));
		if (group) return key.code === input.code || group.test(input);
		return true;
	});
}

/** On a Mac this key reports "down" when the light goes on and "up" when it goes off. */
const isToggleOnly = (input: KeyInput) => input.mac && input.code === "CapsLock";

/** Keys whose press may never be reported, only the release. */
const releaseCounts = (state: KeyboardState, input: KeyInput) =>
	isToggleOnly(input) || input.code === "PrintScreen" || !state.presses[input.code];

export function applyKey(state: KeyboardState, input: KeyInput): KeyboardState {
	const { code, at } = input;
	if (!code) return state;
	const held = reconcile(state.held, input);
	const down = held.find((key) => key.code === code);

	if (input.type === "down" && (input.repeat || down)) {
		// Auto-repeat, or a second "down" without an "up": still the same press.
		return held.length === state.held.length ? state : { ...state, held };
	}

	if (input.type === "up" && down) {
		let remaining = held.filter((key) => key.code !== code);
		if (input.mac && isMeta(code)) remaining = remaining.filter((key) => isModifier(key.code));
		const index = state.log.findIndex((entry) => entry.code === code && entry.heldMs === null);
		const log = index < 0 ? state.log : state.log.map((entry, i) => (i === index ? { ...entry, heldMs: at - down.since } : entry));
		return { ...state, held: remaining, log };
	}

	if (input.type === "up" && !releaseCounts(state, input)) return held.length === state.held.length ? state : { ...state, held };

	// A press, or a release whose press never arrived (Print Screen on Windows, Caps Lock on a Mac).
	const previous = state.lastDown[code];
	const gapMs = previous === undefined ? null : at - previous;
	const chatter = input.type === "down" && gapMs !== null && gapMs < CHATTER_MS;
	const stays = input.type === "down" && !isToggleOnly(input) && !(input.mac && input.meta && !isModifier(code));
	const nextHeld = stays ? [...held, { code, since: at }] : held;
	const plain = [...input.key].length === 1 && input.key !== " " && !input.shift && !input.ctrl && !input.alt && !input.meta;
	const entry: KeyLogEntry = { id: state.nextId, code, key: input.key, heldMs: null, gapMs, chatter };
	const record = nextHeld.length > state.mostHeld;
	return {
		held: nextHeld,
		presses: { ...state.presses, [code]: (state.presses[code] ?? 0) + 1 },
		lastDown: { ...state.lastDown, [code]: at },
		chatter: chatter ? { ...state.chatter, [code]: (state.chatter[code] ?? 0) + 1 } : state.chatter,
		typed: plain ? { ...state.typed, [code]: input.key } : state.typed,
		mostHeld: record ? nextHeld.length : state.mostHeld,
		mostHeldCodes: record ? nextHeld.map((key) => key.code) : state.mostHeldCodes,
		log: [entry, ...state.log].slice(0, LOG_LIMIT),
		nextId: state.nextId + 1,
	};
}

/** The window lost focus: releases will not be reported any more, so nothing can be called held. */
export function releaseAll(state: KeyboardState): KeyboardState {
	return state.held.length ? { ...state, held: [] } : state;
}

export function stuckKeys(state: KeyboardState, now: number, limit = STUCK_MS): HeldKey[] {
	return state.held.filter((key) => now - key.since >= limit);
}
