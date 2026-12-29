import type { ManualToolContent } from "../../tool-manual-content";

// Kubernetes API reference, ConfigMapVolumeSource.defaultMode: "YAML accepts both octal and
// decimal values, JSON requires decimal values for mode bits. Defaults to 0644."
export const content: ManualToolContent = {
	whatItIs: `Octal 755 is 493 in decimal: 7 × 64 + 5 × 8 + 5 × 1. Enter any octal number, and the page gives the decimal value along with this calculation.

## The place values

From the right they are 1, 8, 64, 512 and 4096, each eight times the one before. A three-digit octal number therefore never exceeds 511, which is 777.

A second method needs no powers. Start with the first digit, multiply by 8, add the next digit, and repeat. For 755: 7, then 7 × 8 + 5 = 61, then 61 × 8 + 5 = 493.

## File modes in JSON and Kubernetes

JSON has no octal numbers. In a Kubernetes manifest written as JSON, the mode 0644 has to be given as 420, 0600 as 384 and 0400 as 256. That is also why kubectl shows defaultMode: 420 for a volume that was set to 0644. Nothing is wrong with the file. Paste 644 600 400 755 here to get the four usual values in one go: 420 384 256 493.

The other direction, from 420 back to 644, is one press on Swap.

## A zero in front can change a program

In C and in older JavaScript, 010 in the source code is octal and equals 8. Someone who pads a number with a zero for looks gets a wrong value without any error. Here a leading zero has no effect, because everything you enter is taken as octal anyway.

A number with an 8 or a 9 in it cannot be octal, and is refused.`,
	features: [
		"Sum of digit times power of 8, written out",
		"Lists of modes converted together",
		"Accepts 755, 0755 and 0o755",
		"Signed reading with a fixed size, for memory words",
		"Long values stay exact",
	],
	howToUse: {
		name: "How to convert octal to decimal",
		steps: [
			{ name: "Enter the octal value", text: "Use the Octal Values box, with spaces between several numbers." },
			{ name: "Read the decimal", text: "Decimal Numbers updates while you type." },
			{ name: "Follow the sum", text: "Step by step lists every digit with its power of 8." },
		],
	},
	faqs: [
		{ question: "What is 17 in octal as a decimal number?", answer: "15, from 1 × 8 + 7." },
		{ question: "What is 0644 in decimal?", answer: "420. It is 6 × 64 + 4 × 8 + 4." },
		{ question: "What does octodecimal mean?", answer: "Base 18, which is something else. Octal is base 8. For base 18, use Another base in the Number Base Converter." },
		{ question: "Which Excel formula converts octal?", answer: "OCT2DEC(755) gives 493. It takes up to ten octal digits." },
		{ question: "Should I leave Fixed size on No?", answer: "Yes, for permissions and school exercises. A size only matters for numbers that a computer stored with a sign." },
	],
	seoDescription: "Convert octal to decimal with the powers of 8 written out. Handles lists, so chmod modes 644 and 755 become 420 and 493 for JSON and Kubernetes.",
};
