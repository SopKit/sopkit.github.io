import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Press any key and this keyboard test marks it on a drawing of your keyboard: blue while the key is down, green with a tick once it has worked. When you have pressed them all, the list under the drawing names every key that never arrived.

Choose the drawing that matches yours: a full-size Windows board, a Windows laptop, a full-size Mac board or a MacBook. If you have a short left Shift with an extra key beside it, as on most European boards, turn on European shape.

## Before you press Tab or F5

Letters register as soon as the page is open. Tab, F5, Space, the arrows and Page Down would also move or reload the page, so click the drawing first. While its border is blue, the browser's own shortcuts are held back and those keys are only counted. Press Esc twice quickly to get out again.

## Reading the result

- Dead key: it stays white however often you press it, and it is still listed under Not seen yet.
- Stuck key: it stays blue after you let go. After 6 seconds a warning appears. Holding K down for 7 seconds in our check gave "K has been down for more than 6 seconds."
- Key that types twice: two presses of one key less than 50 ms apart are reported. That would be 20 taps a second with one finger, so the switch is the likelier cause.
- Wrong character: compare the two columns of the press list. Code is the position on the board, Key is what your system typed. If the position is right and the character is not, your language setting is wrong and the keyboard is fine.

On AZERTY, QWERTZ and other layouts the letters on the drawing change to your own as you press them.

## How many keys work at once

Hold several keys and look at Most keys down at once. With left Shift, W and D held, the page shows 3 and names them. Games need combinations like this one.

Budget keyboards join their keys in a grid of shared wires. Some groups of three cannot be told apart, so the keyboard drops one of them on purpose. Which groups fail depends on the wiring: Q, W and E may work while another three do not. Test the exact combination you use. If a third key never lights up while two others are down but works alone, this is the limit of the keyboard and not a fault you can clean away.

## Keys a browser cannot see

- Fn. The keyboard handles it itself, or the system keeps it, and no event reaches a web page. On the laptop drawings it has a dashed outline and is not counted.
- Power, Touch ID, and brightness or backlight keys.
- Volume and media keys are often taken by the system. If one gets through, it is named under Also seen.
- Print Screen on Windows usually sends only its release, so it turns green when you let go. If a screenshot program has claimed the key, nothing arrives.
- Ctrl+W, Ctrl+T, Alt+Tab, Command+Q and similar combinations belong to the browser or the system and will still act.
- The Windows key registers, but it also opens the Start menu.

On a MacBook the top row sends F1 to F12 only while Fn is down, unless you have changed that in the keyboard settings.

## If a key fails

Try it in another program first. Then connect the keyboard to another computer, or plug a second keyboard into this one. If the fault stays with the keyboard, take off the keycap if it is the removable kind and blow out crumbs. If only one application ignores the key, look at that application's shortcuts. On a laptop, a whole group of neighbouring dead keys points to liquid or a loose cable inside, which is a repair.`,
	features: [
		"Drawings for full-size Windows, Windows laptop, full-size Mac and MacBook keyboards",
		"Extra key and tall Enter of European boards at the flick of a switch",
		"List of the keys that have not been seen yet",
		"Warning for a key that stays down for more than 6 seconds",
		"Warning when one key is pressed twice within 50 ms",
		"Largest number of keys held at once, with their names",
		"Last 25 presses with character, position code, hold time and gap",
	],
	howToUse: {
		name: "How to test a keyboard",
		steps: [
			{ name: "Pick the drawing", text: "Choose your board under Keyboard layout and turn on European shape if there is a key between left Shift and Z." },
			{ name: "Click the keyboard", text: "The border turns blue. Tab, F5, Space and the arrows can now be pressed without moving the page." },
			{ name: "Press every key once", text: "Work along the rows. Read Not seen yet to find the keys you missed or that do not work." },
			{ name: "Hold combinations", text: "Hold the keys you use together in a game and check that all of them are named under Down now." },
			{ name: "Leave or start over", text: "Press Esc twice quickly to leave the drawing. Start again clears the results for the next keyboard." },
		],
	},
	faqs: [
		{ question: "Why does the Fn key not light up?", answer: "Fn is handled inside the keyboard or by the system, and browsers get no event for it. To test it, hold Fn and press a function key: if the function key changes what it does, Fn works." },
		{ question: "How do I know if a key is stuck?", answer: "Let go of everything. Down now should say Nothing. A key that is still named there, or that brings up the 6 second warning, is stuck or shorted." },
		{ question: "Why does one key type two letters?", answer: "The contact in the switch bounces and closes twice. Tap the key slowly 20 times here; a warning about two presses within 50 ms confirms it." },
		{ question: "What is ghosting on a keyboard?", answer: "People use the word for two faults: a key that appears without being pressed, and a third key that is ignored while two others are held. Both come from keys that share wires." },
		{ question: "Can I test a phone or tablet keyboard?", answer: "Not the one on the screen, because it does not tell the page which key was touched. A USB or Bluetooth keyboard connected to the phone can be tested." },
		{ question: "Are the keys I press sent anywhere?", answer: "No. They are kept in the open page and are gone when you close or reload it. Typing in the site's search box is not recorded by the test." },
	],
	seoDescription: "Press each key and see it light up on a Windows, Mac or laptop layout. Finds dead, stuck and double-typing keys. Fn never reaches a browser.",
};
