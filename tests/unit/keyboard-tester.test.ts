import { describe, expect, it } from "bun:test";
import { LAYOUT_OPTIONS, buildLayout, keyName, layoutKeys, rowUnits } from "../../src/lib/device/keyboard-layouts";
import {
	CHATTER_MS,
	EMPTY_KEYBOARD_STATE,
	type KeyInput,
	type KeyboardState,
	STUCK_MS,
	applyKey,
	releaseAll,
	stuckKeys,
} from "../../src/lib/device/keyboard-state";

const BASE: KeyInput = { type: "down", code: "", key: "", repeat: false, at: 0, shift: false, ctrl: false, alt: false, meta: false, mac: false };
const input = (type: "down" | "up", code: string, at: number, extra: Partial<KeyInput> = {}): KeyInput => ({ ...BASE, type, code, key: code, at, ...extra });
const play = (inputs: KeyInput[], from: KeyboardState = EMPTY_KEYBOARD_STATE) => inputs.reduce(applyKey, from);
const held = (state: KeyboardState) => state.held.map((key) => key.code);

describe("keyboard drawings", () => {
	it("fills every row to the width of its block", () => {
		for (const { id } of LAYOUT_OPTIONS) {
			for (const iso of [false, true]) {
				for (const block of buildLayout(id, iso).blocks) {
					for (const row of block.rows) expect(rowUnits(row)).toBeCloseTo(block.units, 6);
				}
			}
		}
	});

	it("has no key twice", () => {
		for (const { id } of LAYOUT_OPTIONS) {
			for (const iso of [false, true]) {
				const codes = layoutKeys(buildLayout(id, iso)).map((key) => key.code);
				expect(new Set(codes).size).toBe(codes.length);
			}
		}
	});

	it("matches the key counts of real boards", () => {
		// A US full-size PC board has 104 keys and the European one 105.
		expect(layoutKeys(buildLayout("windows-full")).length).toBe(104);
		expect(layoutKeys(buildLayout("windows-full", true)).length).toBe(105);
		// US MacBook: 78 keys with fn and Touch ID, neither of which reaches a browser.
		expect(layoutKeys(buildLayout("mac-laptop")).length).toBe(76);
	});

	it("names keys the way each system does", () => {
		expect(keyName("KeyA")).toBe("A");
		expect(keyName("Digit7")).toBe("7");
		expect(keyName("Numpad7")).toBe("Numpad 7");
		expect(keyName("AltLeft")).toBe("Left Alt");
		expect(keyName("AltLeft", true)).toBe("Left Option");
		expect(keyName("AudioVolumeUp")).toBe("Audio Volume Up");
	});
});

describe("key state", () => {
	it("tracks keys held together and remembers the most", () => {
		const state = play([input("down", "KeyA", 0), input("down", "KeyS", 10), input("down", "KeyD", 20), input("up", "KeyS", 90)]);
		expect(held(state)).toEqual(["KeyA", "KeyD"]);
		expect(state.mostHeld).toBe(3);
		expect(state.mostHeldCodes).toEqual(["KeyA", "KeyS", "KeyD"]);
		expect(state.log.find((entry) => entry.code === "KeyS")?.heldMs).toBe(80);
	});

	it("does not count auto-repeat as presses", () => {
		const state = play([input("down", "KeyA", 0), input("down", "KeyA", 500, { repeat: true }), input("down", "KeyA", 530, { repeat: true }), input("up", "KeyA", 560)]);
		expect(state.presses.KeyA).toBe(1);
		expect(state.log.length).toBe(1);
	});

	it("flags a second press that comes too soon", () => {
		const bounce = play([input("down", "KeyE", 0), input("up", "KeyE", 20), input("down", "KeyE", 30), input("up", "KeyE", 100)]);
		expect(bounce.chatter.KeyE).toBe(1);
		const typing = play([input("down", "KeyE", 0), input("up", "KeyE", 60), input("down", "KeyE", 120), input("up", "KeyE", 180)]);
		expect(typing.chatter.KeyE).toBeUndefined();
		expect(CHATTER_MS).toBe(50);
	});

	it("reports a key as stuck only after the limit", () => {
		const state = play([input("down", "KeyW", 1000)]);
		expect(stuckKeys(state, 1000 + STUCK_MS - 1)).toEqual([]);
		expect(stuckKeys(state, 1000 + STUCK_MS).map((key) => key.code)).toEqual(["KeyW"]);
		expect(releaseAll(state).held).toEqual([]);
	});

	it("counts Print Screen on Windows, where only the release arrives", () => {
		const state = play([input("up", "PrintScreen", 0), input("up", "PrintScreen", 900)]);
		expect(state.presses.PrintScreen).toBe(2);
		expect(state.held).toEqual([]);
	});

	it("does not leave keys held after Command on a Mac", () => {
		// macOS sends no release for C while Command is down.
		const state = play([
			input("down", "KeyV", 0, { mac: true }),
			input("down", "MetaLeft", 10, { mac: true, meta: true }),
			input("down", "KeyC", 20, { mac: true, meta: true }),
			input("up", "MetaLeft", 80, { mac: true }),
		]);
		expect(state.presses).toEqual({ KeyV: 1, MetaLeft: 1, KeyC: 1 });
		expect(state.held).toEqual([]);
	});

	it("treats Caps Lock on a Mac as a tap each time", () => {
		const state = play([input("down", "CapsLock", 0, { mac: true }), input("up", "CapsLock", 4000, { mac: true })]);
		expect(state.presses.CapsLock).toBe(2);
		expect(state.held).toEqual([]);
	});

	it("drops a modifier whose release was lost", () => {
		const state = play([
			input("down", "ShiftLeft", 0, { shift: true }),
			input("down", "ShiftRight", 10, { shift: true }),
			input("up", "ShiftRight", 50),
			input("down", "KeyA", 60),
		]);
		expect(held(state)).toEqual(["KeyA"]);
	});

	it("does not count the late release of a dropped key as a press", () => {
		// AltGr on Windows: a Left Ctrl press comes first and its flag is not kept.
		const state = play([
			input("down", "ControlLeft", 0, { ctrl: true }),
			input("down", "AltRight", 0, { alt: true }),
			input("up", "ControlLeft", 100, { alt: true }),
			input("up", "AltRight", 100),
		]);
		expect(state.presses).toEqual({ ControlLeft: 1, AltRight: 1 });
		expect(state.held).toEqual([]);
	});

	it("learns the character a key types, without modifiers", () => {
		const state = play([input("down", "KeyQ", 0, { key: "a" }), input("down", "KeyW", 5, { key: "Z", shift: true }), input("down", "Space", 9, { key: " " })]);
		expect(state.typed).toEqual({ KeyQ: "a" });
	});
});
