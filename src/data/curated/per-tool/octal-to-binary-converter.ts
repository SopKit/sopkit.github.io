import type { ManualToolContent } from "../../tool-manual-content";

// Mode bits: inode(7) manual page.
export const content: ManualToolContent = {
	whatItIs: `Replace each octal digit by three bits: 7 is 111, 5 is 101, 4 is 100. So 754 is 111101100. No division and no carrying is involved.

## Taking a chmod number apart

The main use today is seeing what a permission number allows. Enter 640 and look at the steps: 6 is 110, 4 is 100, 0 is 000. The three bits stand for read, write and execute, so the owner may read and write, the group may read, and others may do nothing.

Four digits work the same way. In 2775 the first digit, 2, is 010. That is the setgid bit, which makes new files in a folder belong to the folder's group. 1777, the mode of /tmp, starts with 001, the sticky bit.

If you want the letters or a command and not the bits, the chmod calculator is the shorter way.

## What a umask does

A umask lists the bits to take away. 022 is 000 010 010. The write bits of group and others are set in it, so they are removed from new files. This is easier to see in binary than in any explanation with subtraction.

## Leading zeros in the result

022 comes out as 10010, because the result is a plain number and the zeros in front of a number are not written. The table keeps them, with all three bits for every digit from the first one that is not zero. For columns that line up, fill the missing places on the left yourself.

Digits 8 and 9 do not exist in octal. If the input holds one, it is a decimal number, and the page says which group is wrong.`,
	features: [
		"Three bits per digit, listed one by one",
		"Handles modes with a fourth digit such as 4755 or 1777",
		"Reads 755, 0755 and 0o755 alike",
		"Several values at once, one per line if you like",
		"Refuses 8 and 9 and never guesses",
	],
	howToUse: {
		name: "How to convert octal to binary",
		steps: [
			{ name: "Enter octal digits", text: "Type a value such as 755 into Octal Values." },
			{ name: "Match digits and bits", text: "Read the Step by step table from top to bottom." },
			{ name: "Copy the bits", text: "Press Copy next to Binary Values." },
		],
	},
	faqs: [
		{ question: "What is 777 in binary?", answer: "111111111, nine ones: read, write and execute for everyone." },
		{ question: "What is octal 10?", answer: "1000 in binary and 8 in decimal." },
		{ question: "Why three bits?", answer: "Three bits have eight combinations, 000 to 111, exactly as many as octal has digits." },
		{ question: "Which numbers need the 0o?", answer: "None on this page. Python and JavaScript need it to tell octal from decimal, and C uses a single 0 in front." },
	],
	seoDescription: "Convert octal to binary, three bits for each digit, shown one by one. See what chmod modes such as 640, 2775 or a umask of 022 mean bit by bit.",
};
