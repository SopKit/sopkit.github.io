/** Controller names, button labels and the W3C standard layout. */

export interface GamepadIdentity {
	name: string;
	/** Four lower-case hex digits, when the browser gives them. */
	vendor: string | null;
	product: string | null;
}

/** Controllers that announce themselves as just "Wireless Controller". IDs from the Linux kernel's hid-ids.h. */
const KNOWN_PRODUCTS: Record<string, string> = {
	"054c:05c4": "DualShock 4 (PS4)",
	"054c:09cc": "DualShock 4 (PS4)",
	"054c:0ce6": "DualSense (PS5)",
	"054c:0df2": "DualSense Edge (PS5)",
	"057e:2006": "Joy-Con (left)",
	"057e:2007": "Joy-Con (right)",
	"057e:2009": "Switch Pro Controller",
};

/**
 * Read Gamepad.id. Chrome writes "Name (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)",
 * Firefox writes "54c-ce6-Name", Windows XInput pads have no numbers at all.
 */
export function parseGamepadId(id: string): GamepadIdentity {
	const pad = (hex: string) => hex.toLowerCase().padStart(4, "0");
	const chrome = /vendor:\s*([0-9a-f]{1,4})\s+product:\s*([0-9a-f]{1,4})/i.exec(id);
	const firefox = /^([0-9a-f]{1,4})-([0-9a-f]{1,4})-(.*)$/i.exec(id);
	let vendor: string | null = null;
	let product: string | null = null;
	let name = id;
	if (chrome) {
		vendor = pad(chrome[1]);
		product = pad(chrome[2]);
		name = id.replace(/\s*\([^()]*vendor:[^()]*\)\s*$/i, "");
	} else if (firefox) {
		vendor = pad(firefox[1]);
		product = pad(firefox[2]);
		name = firefox[3];
	} else {
		name = id.replace(/\s*\((?:[^()]*\s)?STANDARD GAMEPAD\)\s*$/i, "");
	}
	if (/^xinput$/i.test(name)) name = "XInput controller";
	const known = vendor && product ? KNOWN_PRODUCTS[`${vendor}:${product}`] : undefined;
	return { name: known ?? (name.trim() || "Unnamed controller"), vendor, product };
}

export type Family = "xbox" | "playstation" | "nintendo" | "generic";

export function controllerFamily(id: string): Family {
	const { vendor } = parseGamepadId(id);
	if (vendor === "054c" || /playstation|dualshock|dualsense/i.test(id)) return "playstation";
	if (vendor === "057e" || /joy-?con|switch pro/i.test(id)) return "nintendo";
	if (vendor === "045e" || /xbox|xinput/i.test(id)) return "xbox";
	return "generic";
}

/**
 * Button names by standard index. The standard fixes positions 0 to 16, not the
 * letters printed on them. 17 is where Chromium puts the one extra button of
 * each maker (device/gamepad/gamepad_standard_mappings.h).
 */
const NAMES: Record<Family, readonly string[]> = {
	xbox: ["A", "B", "X", "Y", "LB", "RB", "LT", "RT", "View", "Menu", "Left stick press", "Right stick press", "D-pad up", "D-pad down", "D-pad left", "D-pad right", "Xbox button", "Share"],
	playstation: ["Cross", "Circle", "Square", "Triangle", "L1", "R1", "L2", "R2", "Create / Share", "Options", "L3", "R3", "D-pad up", "D-pad down", "D-pad left", "D-pad right", "PS button", "Touchpad press"],
	nintendo: ["B", "A", "Y", "X", "L", "R", "ZL", "ZR", "Minus", "Plus", "Left stick press", "Right stick press", "D-pad up", "D-pad down", "D-pad left", "D-pad right", "Home", "Capture"],
	generic: ["Bottom button", "Right button", "Left button", "Top button", "Left bumper", "Right bumper", "Left trigger", "Right trigger", "Select", "Start", "Left stick press", "Right stick press", "D-pad up", "D-pad down", "D-pad left", "D-pad right", "Home"],
};

export const STANDARD_BUTTON_COUNT = 17;

export function buttonName(index: number, family: Family, standard: boolean): string {
	const named = standard ? NAMES[family][index] : undefined;
	return named ?? `Button ${index}`;
}

/** Short marks for the drawing: the four face buttons in standard order (bottom, right, left, top). */
export const FACE_MARKS: Record<Family, readonly [string, string, string, string]> = {
	xbox: ["A", "B", "X", "Y"],
	playstation: ["✕", "○", "□", "△"],
	nintendo: ["B", "A", "Y", "X"],
	generic: ["1", "2", "3", "4"],
};

export interface StickPair {
	label: string;
	x: number;
	y: number;
}

/**
 * Which axes to treat as sticks. The standard mapping defines two sticks. For
 * other pads the order is up to the driver, so axes are only paired as numbered.
 */
export function stickPairs(axisCount: number, standard: boolean): StickPair[] {
	const pairs: StickPair[] = [];
	if (axisCount >= 2) pairs.push({ label: standard ? "Left stick" : "Axes 0 and 1", x: 0, y: 1 });
	if (axisCount >= 4) pairs.push({ label: standard ? "Right stick" : "Axes 2 and 3", x: 2, y: 3 });
	return pairs;
}
