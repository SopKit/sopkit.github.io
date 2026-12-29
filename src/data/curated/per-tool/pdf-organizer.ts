import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Open a PDF here and every page appears as a small picture. Drag the pictures into the order you want, turn pages that lie sideways, remove the ones you do not need, and save the result as a new PDF.

Seeing the pages is the point. Tools that ask for "3, 1-2" work well when you know the numbers; this one is for when you have to look to know which page is which, as with a pile of scans or a report with a stray blank page.

## Try it with five pages

Take a file with pages one to five. Press the right arrow on page 1, the rotate button on page 3 and the bin on page 4, then drag page 5 to the front. The cards now read 5, 2, 1, 3, with a 90° label on page 3, and the bar at the top says "4 of 5 pages kept". Save PDF gives a four-page file in exactly that order, with the last page turned.

The number on each card is the page's place in your original. It does not change as you move cards, so you can always tell what went where.

## Moving pages

- Drag a card and drop it on another card. The dragged page takes that place and the rest move along.
- The left and right arrows move a page one step. They work with the keyboard and are the dependable choice on a phone.
- Reverse order flips the whole document, useful for a stack that was scanned from the last page to the first.
- Restore original brings back removed pages and undoes every move and turn.

Long documents are shown 24 pages at a time. You can drag within a group; to carry a page into the next one, press its right arrow at the end of the group and then choose Next group. For moving a whole chapter in a 200-page file, typing page ranges in the Extract Pages tool and merging the parts is quicker.

## What happens to removed pages

They are taken out of the saved file, not just hidden. This needs care: when a page you keep has a link to a page you removed, the removed page can travel along inside the file where no reader shows it. We tested that case, and the save step now clears such pages out.

Words on the pages you keep are a different matter. To take a name or an account number out of a page, use a redaction tool.

## What is kept and what is lost

Text stays text, pictures are not recompressed, and turning a page only changes its rotation mark. Some things belong to the document as a whole and do not survive:

- bookmarks in the side panel
- fillable form fields, which keep their look but can no longer be typed in
- links that pointed to a removed page
- digital signatures, which stop validating after any change

If the PDF has a password, the page asks for it, and the saved copy has none. Add a new one with the PDF Password Protect tool if the document needs it. At least one page has to stay; the bin is switched off on the last card.`,
	features: [
		"Picture of every page, so you can sort by looking",
		"Drag and drop, plus arrow buttons for keyboard and touch",
		"Turns single pages in steps of 90°",
		"Removes pages for real, including ones that links would drag along",
		"Reverse order and Restore original buttons",
		"Opens password-protected files when you enter the password",
	],
	howToUse: {
		name: "How to reorder, rotate and delete PDF pages",
		steps: [
			{ name: "Open the PDF", text: "Drop it on the box. The page cards appear as soon as each picture is drawn." },
			{ name: "Sort the cards", text: "Drag them, or use the arrows under each card." },
			{ name: "Turn or remove pages", text: "The round arrow turns a page clockwise by 90°; the bin removes it." },
			{ name: "Check the count", text: "The bar above the cards shows how many pages will be kept. Restore original starts over." },
			{ name: "Press Save PDF", text: "The new file has -organized added to its name. Your original stays as it was." },
		],
	},
	faqs: [
		{ question: "Can I combine pages from two PDFs?", answer: "Not on this page, which opens one file at a time. Merge the files first, then open the merged PDF here and sort the pages." },
		{ question: "I removed the wrong page. Can I get it back?", answer: "Press Restore original. It brings everything back to the starting order, so you repeat the other changes afterwards." },
		{ question: "Does rotating a page reduce its quality?", answer: "No. Only the page's rotation mark changes; the text and images are not redrawn." },
		{ question: "Why are my bookmarks missing in the new file?", answer: "The page order is rebuilt in a new document, and the bookmark list is not copied. The Replace PDF Bookmarks tool can add new ones." },
		{ question: "Is there a page limit?", answer: "There is no fixed limit. Very large scans depend on your device's memory, and phones run out sooner than computers." },
		{ question: "Can I duplicate a page here?", answer: "No. Use the Duplicate Pages tool, then come back if you need to sort the copies." },
	],
	seoDescription: "See every page of a PDF as a thumbnail, drag pages into order, rotate or delete them and save a new file. Bookmarks are not kept in the new copy.",
};
