import type { ManualToolContent } from "../../tool-manual-content";

// Mode bits: inode(7) and chmod(1) manual pages.
export const content: ManualToolContent = {
	whatItIs: `Cut a binary number into groups of three from the right, and each group is one octal digit. 111101101 is 111 101 101, and that is 755.

## Why this exact number is famous

Unix stores a file's permissions as nine bits: read, write and execute for the owner, then for the group, then for everyone else. rwxr-xr-x is 111101101. Nobody wants to type nine bits, so chmod takes the octal form 755. If you start from the letters, write 1 for each letter and 0 for each hyphen, and convert.

- rw-r--r-- is 110100100, or 644
- rwx------ is 111000000, or 700
- rw-rw---- is 110110000, or 660

A tenth, eleventh and twelfth bit on the left stand for sticky, setgid and setuid. 100111101101 is 4755.

## Bytes do not divide evenly

A byte has eight bits, and eight is not a multiple of three. The first octal digit of a byte therefore only gets two bits and is never above 3: 11111111 is 377. For the same reason, joining two bytes changes the digits. 11111111 11111111 as two values is 377 377, while the sixteen bits as one number are 177777.

So decide first whether your bits are one number. With a space between them they are converted separately. The switch One number on each line joins them.

## Zeros in front

The result is a number, and leading zeros are dropped: 000010010 gives 22. As a umask you would write 022. The group table still shows all bits that carry a value.`,
	features: [
		"Three-bit groups listed with their value and octal digit",
		"Works for permission bits, bytes and long numbers",
		"Lists, or one number per line with spaces inside it",
		"Exact for 64 bits and more",
		"Points out a digit that is not 0 or 1",
	],
	howToUse: {
		name: "How to convert binary to octal",
		steps: [
			{ name: "Type the bits", text: "Use Binary Numbers. Separate several numbers with spaces." },
			{ name: "Join groups if necessary", text: "Turn on One number on each line when the spaces are only there for reading." },
			{ name: "Read the digits", text: "Octal Values holds the result, and the table shows which three bits gave which digit." },
		],
	},
	faqs: [
		{ question: "What is 110100100 in octal?", answer: "644, the usual permission for a normal file: the owner may write, everyone may read." },
		{ question: "Is there a quick way without a calculator?", answer: "Yes. Learn the eight groups from 000 = 0 to 111 = 7. The value of a group is 4, 2 and 1 for its three places." },
		{ question: "What if the count of bits is not a multiple of three?", answer: "Add zeros on the left. 11010 becomes 011 010, which is 32." },
		{ question: "How do I get to octal from hex?", answer: "Write the hex digits as bits and regroup them. The Number Base Converter does this in one step." },
	],
	seoDescription: "Convert binary to octal in groups of three bits, with each group shown. Turns rwx permission bits such as 111101101 into the chmod number 755.",
};
