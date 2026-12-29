import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Convert an IPv4 address between its dotted form, decimal, hexadecimal, binary and octal. 192.0.2.1 is 3221225985, 0xC0000201 and 11000000.00000000.00000010.00000001. Enter it dotted, as a number, in hexadecimal or in binary, and get all the forms.

## One number, written in four bytes

An IPv4 address is a number of 32 bits. The dots only make it easier to read. The decimal value comes from 192 × 16,777,216 + 0 × 65,536 + 2 × 256 + 1. Databases often store that number, because it takes four bytes and sorts correctly. As text, 10.0.0.9 would come after 10.0.0.10.

## The octal surprise

Some programs read a part that starts with 0 as octal. 010.0.0.1 is then 8.0.0.1 and not 10.0.0.1. Attackers have used that difference to get past filters. Never fill up addresses with zeros, and refuse such input in your own code.

A browser accepts http://3221225985/ too and turns it into the normal address. In a mail, a link like that is a sign of a trick.

## More lines in the result

- IPv4-mapped IPv6, ::ffff:192.0.2.1, is how a server that listens only on IPv6 sees an IPv4 visitor
- The reverse DNS name 1.2.0.192.in-addr.arpa is the place for the PTR record
- Kind says whether the address is public, private, loopback, link-local or reserved. 192.0.2.0/24 is kept free for documentation, which is why it stands in this example

To work with a whole network and its mask, use the subnet calculator.`,
	features: [
		"Reads dotted, decimal, hexadecimal and binary input",
		"Shows all forms at once",
		"IPv4-mapped IPv6 address and reverse DNS name",
		"Names private, loopback and reserved addresses",
		"Refuses numbers above 4,294,967,295",
	],
	howToUse: {
		name: "How to convert an IP address",
		steps: [
			{ name: "Enter one form", text: "Type 192.0.2.1, 3221225985 or 0xC0000201." },
			{ name: "Run it", text: "Press Run IP Converter." },
			{ name: "Take the form you need", text: "Copy the line for your database, script or DNS zone." },
		],
	},
	faqs: [
		{ question: "How do I convert an IP address to a number by hand?", answer: "Multiply the four parts by 16777216, 65536, 256 and 1 and add the results." },
		{ question: "Which function does it in SQL?", answer: "INET_ATON in MySQL and MariaDB, and INET_NTOA for the way back. PostgreSQL has the types inet and cidr and needs no number." },
		{ question: "Does the number show where someone lives?", answer: "No. It is only another way to write the same address." },
		{ question: "What is the largest IPv4 number?", answer: "4294967295, which is 255.255.255.255." },
	],
	seoDescription: "Convert an IPv4 address to decimal, hex, binary and octal, or back again. Also shows the IPv6-mapped form, the reverse DNS name and the kind of address.",
};
