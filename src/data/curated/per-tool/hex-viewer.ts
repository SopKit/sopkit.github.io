import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Open any file to see its bytes in hex with the matching characters beside them, search for text or byte patterns, and read the value at any position. Only the part on screen is loaded, so a disk image of several gigabytes opens as fast as a small picture.

Each row starts with an offset, the position of its first byte in hex. Then come the bytes, and on the right the same bytes as characters, with a dot for anything that is not a printable ASCII sign.

## A 69-byte picture to practise on

The page opens a real PNG of a single red pixel. Its first eight bytes, 89 50 4e 47 0d 0a 1a 0a, identify every PNG. The right side shows them as .PNG and dots.

Press Find next with IDAT in the search field. It is found at offset 37, or 0x25: this is where the picture data begins. Now go to offset 16. The four bytes 00 00 00 01 are the width. The Inspector says 16777216, which is clearly wrong for one pixel. Set Byte order to Big-endian and the 32-bit value becomes 1, because PNG stores its numbers with the high byte first. When a value looks absurdly large, try the other order before you suspect the file.

## Searching

- Text (UTF-8) suits most files. Accented letters and emoji are turned into their UTF-8 bytes.
- Text (UTF-16) finds strings in Windows programs, where a zero byte follows each letter.
- Hex bytes takes patterns such as FF D8 FF or 0x0d,0x0a.

The search starts at the selected byte, goes through the whole file and begins again at the top. A match across two rows is found like any other.

## What the Inspector shows

For the selected byte and those after it: binary, whole numbers of 8 to 64 bits with and without a sign, floating-point numbers, the UTF-8 character and the date if the four bytes are a Unix time. Near the end of a file, longer types are marked as past the end.

## Common uses

- Find out what a file without an ending is: %PDF, PK for ZIP and Office files, GIF8 or ID3 stand right at the start.
- Look for a byte order mark, EF BB BF, that upsets a script or a CSV import.
- See whether lines end in 0d 0a (Windows) or 0a (Linux and macOS).
- Check if a failed download is really an HTML error page.

You can move with the arrow keys, Page Up and Page Down, and Ctrl with Home or End jumps to the start or the end. Copy page and Download dump give text in the layout of hexdump -C; the dump is limited to files of 20 MB.

This is a viewer. It cannot change bytes, compare two files or decode structures for you.`,
	features: [
		"Reads only the visible part, so file size hardly matters",
		"Finds text, UTF-16 strings and hex patterns anywhere in the file",
		"Shows integers, floats, characters and dates in either byte order",
		"Jumps to decimal or 0x offsets",
		"8, 16 or 32 bytes per row, with 8 on small screens",
		"Copies or saves the view in the format of hexdump -C",
	],
	howToUse: {
		name: "How to view a file in hex",
		steps: [
			{ name: "Open a file", text: "Use Choose any file or drop it here. Its name and exact size appear below the box." },
			{ name: "Move around", text: "Click a byte and use the arrow keys, press Next, or type a position in Go to offset." },
			{ name: "Search", text: "Choose what to Search for, type it and press Find next. Press it again for the next match." },
			{ name: "Read the value", text: "The Inspector explains the selected byte. Change Byte order if the numbers make no sense." },
		],
	},
	faqs: [
		{ question: "How can I tell a file's real type from its bytes?", answer: "Look at the first few. PNG starts with 89 50 4e 47, JPEG with ff d8 ff, PDF with 25 50 44 46 and ZIP, DOCX and XLSX with 50 4b." },
		{ question: "What does little-endian mean?", answer: "The lowest byte comes first, so 01 00 00 00 is 1. Most computers and phones store numbers this way, while network protocols and formats like PNG use the opposite." },
		{ question: "Can I edit the bytes?", answer: "No, the file is only read. Use a desktop hex editor such as HxD or ImHex for changes, and work on a copy." },
		{ question: "Does it work with files of several gigabytes?", answer: "Yes, because pieces are loaded only as you need them. Searching has to read everything, so it takes longer the larger the file is, and Stop ends it." },
		{ question: "Why are there so many dots on the right?", answer: "A dot stands for any byte outside printable ASCII. Pictures, archives and programs are mostly such bytes, whereas text files show readable words." },
	],
	seoDescription: "View any file in hex and ASCII. Search for text or byte patterns, jump to an offset and read integers, floats and dates in both byte orders.",
};
