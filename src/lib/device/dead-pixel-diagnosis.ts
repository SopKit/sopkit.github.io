/**
 * Works out which part of a pixel is faulty from how the dot looks on a black
 * and on a white screen.
 *
 * A pixel mixes red, green and blue light. On black all three parts should be
 * off, so any light there comes from parts stuck on. On white all three should
 * be on, so any missing light comes from parts stuck off.
 */

/** Bit mask of lit parts: red 1, green 2, blue 4. */
export type Light = number;

export const LIGHT_NAMES = ["Black", "Red", "Green", "Yellow", "Blue", "Magenta", "Cyan", "White"] as const;
const NO_LIGHT = 0;
const ALL_LIGHT = 7;

export type FaultKind = "none" | "dead" | "hot" | "stuck-on" | "stuck-off" | "mixed" | "not-a-pixel";

export interface Diagnosis {
	kind: FaultKind;
	title: string;
	explanation: string;
	/** How the dot would look on each colour screen; empty when no pixel fault fits. */
	appearance: { screen: string; screenLight: Light; dot: Light }[];
}

const SCREENS: Light[] = [0, 7, 1, 2, 4, 6, 5, 3];

function partNames(light: Light): string {
	const names = ["red", "green", "blue"].filter((_, i) => light & (1 << i));
	return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0];
}

/** What a pixel shows when some parts are stuck on and others stuck off. */
export function dotOnScreen(screen: Light, stuckOn: Light, stuckOff: Light): Light {
	return (screen | stuckOn) & ~stuckOff & ALL_LIGHT;
}

/** `onBlack` and `onWhite` are the colours of the dot; black on black means it cannot be seen. */
export function diagnosePixel(onBlack: Light, onWhite: Light): Diagnosis {
	const stuckOn = onBlack;
	const stuckOff = ALL_LIGHT & ~onWhite;
	const describe = (kind: FaultKind, title: string, explanation: string): Diagnosis => ({
		kind,
		title,
		explanation,
		appearance:
			kind === "none" || kind === "not-a-pixel"
				? []
				: SCREENS.map((s) => ({ screen: LIGHT_NAMES[s], screenLight: s, dot: dotOnScreen(s, stuckOn, stuckOff) })),
	});

	if (stuckOn & stuckOff) {
		return describe(
			"not-a-pixel",
			"This does not fit a single faulty pixel",
			"The same part would have to be lit on black and dark on white. Wipe the spot, look again, and check whether it is dust, a scratch or pressure damage.",
		);
	}
	if (stuckOn === NO_LIGHT && stuckOff === NO_LIGHT) {
		return describe("none", "No fault on black or white", "A pixel that disappears on both screens is working. If you still see a mark, it is on the surface of the screen.");
	}
	if (stuckOff === ALL_LIGHT) {
		return describe("dead", "Dead pixel", "All three parts stay off, so the dot is black on every colour and hidden on black. Flashing colours very rarely helps; this is a warranty question.");
	}
	if (stuckOn === ALL_LIGHT) {
		return describe("hot", "Hot pixel, also called a bright pixel", "All three parts stay on, so the dot is white on every colour and hidden on white. It behaves like a stuck pixel with every part stuck.");
	}
	if (stuckOff === NO_LIGHT) {
		return describe("stuck-on", `Stuck pixel: ${partNames(stuckOn)} always on`, "Part of the pixel still works. This is the kind that sometimes recovers, by itself or after flashing colours.");
	}
	if (stuckOn === NO_LIGHT) {
		return describe("stuck-off", `Partly dead pixel: ${partNames(stuckOff)} always off`, "The rest of the pixel works, so the dot shows only on colours that need the missing part.");
	}
	return describe("mixed", `Stuck pixel: ${partNames(stuckOn)} always on, ${partNames(stuckOff)} always off`, "Two different faults in one pixel. The dot keeps nearly the same colour on every screen.");
}
