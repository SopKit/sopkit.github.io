import type { ManualToolContent } from "../../tool-manual-content";

// st_mode layout: inode(7) manual page, S_IFREG 0100000.
export const content: ManualToolContent = {
	whatItIs: `To write a decimal number in octal, divide by 8 until nothing is left and collect the remainders. 100 ÷ 8 is 12 remainder 4, 12 ÷ 8 is 1 remainder 4, 1 ÷ 8 is 0 remainder 1. From the last to the first: 144.

## Making sense of a mode from a program

Many languages hand you file permissions as a decimal number. In Python, os.stat(path).st_mode may return 33188. That tells a reader nothing. In octal it is 100644: the 100 in front says "regular file", and 644 are the permissions. 33261 is 100755, an executable file. Git uses the same two numbers for its files.

A mode of 420, seen in Kubernetes output, is 644, and 511 is 777.

## Checking your homework

The table lists quotient and remainder for each division, so an error is easy to find. Two checks work without it. The last octal digit is the remainder after dividing by 8, so 100 must end in 4. And no digit may be 8 or 9.

Going through binary is a good second way. 100 is 1100100, in groups of three 001 100 100, and that reads 144 again.

## Fixed sizes

Eight bits need three octal digits, 16 bits need six, 32 need eleven and 64 need twenty-two. Choose a size to get leading zeros, as in 012 for 10, or to store a negative number. -1 becomes 377 in 8 bits and 177777 in 16 bits. Three octal digits are nine bits, one more than a byte, so the first digit of a byte stops at 3.`,
	features: [
		"Division by 8 with all quotients and remainders",
		"Turns st_mode values such as 33188 into readable modes",
		"Leading zeros and negative numbers for 8 to 64 bits",
		"Understands 1,024 as one number",
		"Many numbers in one go",
	],
	howToUse: {
		name: "How to convert decimal to octal",
		steps: [
			{ name: "Enter one or more numbers", text: "Type into Decimal Numbers." },
			{ name: "Pick a fixed size only when you need one", text: "It adds zeros in front and changes how negative numbers are written." },
			{ name: "Copy the octal digits", text: "They stand in Octal Values, without a 0 or 0o prefix." },
		],
	},
	faqs: [
		{ question: "What is 8 in octal?", answer: "10. The digits end at 7, so eight starts a new place." },
		{ question: "What is 493 in octal?", answer: "755, the common mode for folders and programs." },
		{ question: "How do I print octal in code?", answer: "Python has oct(493), which writes 0o755. In C and shell printf the format is %o." },
		{ question: "Why is octal still used?", answer: "Almost only because of Unix permissions, where every group has three bits. For bytes, hexadecimal fits better." },
	],
	seoDescription: "Convert decimal to octal with each division by 8 shown. Reads file modes such as 33188 or 420 as 100644 and 644, and pads to 8, 16, 32 or 64 bits.",
};
