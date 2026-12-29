import type { ManualToolContent } from "../../tool-manual-content";

// Run on 21 deliberately broken PNG files and 7 good ones. Rules: https://www.w3.org/TR/png-3/
export const content: ManualToolContent = {
	whatItIs: `Check whether a PNG file is intact and follows the PNG standard. The validator reads the whole file, compares every checksum, unpacks the picture data and tells you in one line: VALID or NOT VALID, with each problem and the byte where it sits.

## Why a file that opens can still be broken

Browsers and photo viewers are forgiving. They show what they can and keep quiet about the rest. A stricter program, such as an app store upload, a print system or a game engine, may refuse the same file. A checker that only looks at the block structure misses faults of this kind as well, so this one also unpacks the pixels and counts them.

## What we tested it with

We broke a small PNG in 21 ways and ran each copy. All 21 were reported as NOT VALID, with the right reason. Some of the answers:

- One flipped bit in the picture: CRC mismatch for IDAT at byte 33.
- Correct checksums, but too few pixels inside: PNG image data is truncated.
- A second gamma chunk: gAMA may appear only once; a second one is at byte 49.
- A JPG renamed to .png: The bytes look like a JPEG file with the wrong name.

The undamaged original and six other PNG files passed.

## The line-ending trap

One case deserves a word of its own. The first eight bytes of a PNG contain a Windows line ending, placed there to reveal copies that were treated as text. If an FTP program in ASCII mode or a Git setting has changed it, the file is ruined from start to finish. The validator recognizes this and tells you to copy the file again as binary, because repairing it makes no sense.

## What the faults mean for you

- Missing IEND or a truncated chunk: the download or upload stopped early. Fetch the file again.
- CRC mismatch in IDAT: the picture itself is damaged. A viewer may show the upper part and then stripes or grey.
- CRC mismatch in a text chunk: the picture is fine and only the note is damaged.
- Unexpected bytes after IEND: harmless for display, but something was attached to the file. Saving it again in an editor drops it.

## Limits

Valid means that the file is built correctly. It does not mean that the picture is sharp, safe to trust or in the colors you want. Animated PNG files are checked as still pictures plus their extra chunks; the frame extractor tests the animation in detail. The page does not repair anything.`,
	features: [
		"Gives a clear verdict, VALID or NOT VALID, for each file",
		"Compares the CRC of every chunk and names the byte where a fault starts",
		"Unpacks the picture data and checks its size, row filters and checksum",
		"Finds chunks that are missing, doubled or in the wrong order",
		"Recognizes files damaged by a text-mode copy and other formats renamed to .png",
		"Checks several files in one run",
	],
	howToUse: {
		name: "How to check a PNG file",
		steps: [
			{ name: "Add the files", text: "Drop one or more on PNG files to check." },
			{ name: "Press Check the PNG", text: "Large pictures take a little longer, because every row is unpacked." },
			{ name: "Read the verdict", text: "VALID comes with the size and type of the picture. NOT VALID is followed by one line for each problem." },
		],
	},
	faqs: [
		{ question: "How do I know if a PNG is corrupted?", answer: "Run it through this check. A CRC mismatch, a missing IEND or truncated data all mean that bytes were lost or changed." },
		{ question: "Can a corrupted PNG be repaired?", answer: "Rarely in full. If only the checksum or the end mark is wrong, opening and saving the file in an editor can help; lost picture data does not come back." },
		{ question: "Why does my PNG open in the browser but not in another program?", answer: "The browser skips many faults without a word. The list here shows what the stricter program may be objecting to." },
		{ question: "Does it detect a JPG with a .png extension?", answer: "Yes. It looks at the first bytes and not at the name, and tells you what the file seems to be." },
		{ question: "How is this different from the PNG chunk inspector?", answer: "The inspector shows what is stored in the file, including text and EXIF. The validator judges whether the file is correct, down to the packed pixels." },
	],
	seoDescription: "Check if a PNG is corrupted. Tests the signature, every CRC, the chunk order and the packed pixels, and names the byte where the fault is. No repair.",
};
