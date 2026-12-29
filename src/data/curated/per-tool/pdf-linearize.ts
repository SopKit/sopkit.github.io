import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Linearizing a PDF reorders what is inside it so that a browser can show page 1 while the rest is still downloading. Acrobat calls the same thing Fast Web View. This tool makes such a copy and checks it before you download it.

An ordinary PDF keeps its table of contents for the machine, the list saying where every object is, at the very end. A reader may need that end before it can draw anything. A linearized file puts the objects for page 1 near the start, together with hints about where the other pages are.

## Does your PDF need it?

It helps with large files that people open from a website: manuals, catalogues, annual reports of 10 MB and up. It makes no visible difference to a 300 KB flyer, to email attachments, or to files opened from a disk.

The web server has to cooperate as well. It must answer requests for part of a file, known as byte-range requests. You can test yours by asking for the first 100 bytes with curl:

curl -s -o /dev/null -w "%{http_code}" -r 0-99 https://example.com/file.pdf

An answer of 206 means partial requests work. With 200 the whole file is sent each time, and the new layout may bring little.

## Two files we ran

- A 30-page text PDF went from 8,105 to 14,583 bytes. The hints cost a few kilobytes, which looks like a lot only because the file is tiny.
- A two-page scan went from 191,785 to 192,850 bytes, about half a percent more.

Both came back as "Optimized: yes" from pdfinfo, and qpdf's own check found no linearization errors in the 30-page file. Expect the file to grow slightly, not shrink. If size is the problem, compress first and linearize last.

## Always the last step

Any later change can break the layout. Many editors save by adding to the end of the file, and then the recorded length no longer matches. The result line "Fast web view before" tells you which case you have: yes, no, or broken by a later save.

So finish editing, compressing, adding page numbers and setting a password first. Sign after linearizing, and only if your signing program is known to keep the layout, since a signature is itself an addition; conversely, linearizing a signed PDF makes its signature invalid.

## What stays the same

Pages, text, pictures, links, bookmarks and form fields are not altered, only stored in another order. A PDF with an open password is refused until you unlock it. One with permission limits only is accepted and keeps them.`,
	features: [
		"Writes a linearized copy, the layout Acrobat calls Fast Web View",
		"Reports whether the original already had it, or had it broken by a later save",
		"Checks the marker and the recorded length in the new file before offering it",
		"Shows the exact size before and after",
		"Leaves pages, links, bookmarks and form fields as they are",
	],
	howToUse: {
		name: "How to make a fast web view PDF",
		steps: [
			{ name: "Finish the document first", text: "Do all editing and compressing beforehand, because later changes undo the new layout." },
			{ name: "Drop it on the PDF file box", text: "There are no settings to choose." },
			{ name: "Press Make fast web view PDF", text: "Read the before and after lines. If it already said yes before, you can keep your original." },
			{ name: "Upload the new file", text: "Replace the old PDF on your website, then clear any cache so visitors get the new copy." },
		],
	},
	faqs: [
		{ question: "How can I tell whether a PDF is linearized?", answer: "Run it here and read \"Fast web view before\", or open Document Properties in Acrobat, which has a Fast Web View line." },
		{ question: "Does linearizing make a PDF smaller?", answer: "No, usually a little larger, since hints are added. Our scan grew by about 1 KB." },
		{ question: "Will it improve my Google ranking?", answer: "Do not expect that. The benefit is for visitors who open a large PDF on a slow connection and see the first page sooner." },
		{ question: "Why does the PDF still load slowly?", answer: "Page 1 may itself contain a huge picture, the server may not support partial requests, or the reader may wait for the whole file by design." },
		{ question: "Can I linearize a password-protected PDF?", answer: "Not directly here. Unlock it, and add the password again afterwards; note that protecting it rewrites the file and removes the layout." },
	],
	seoDescription: "Linearize a PDF so page 1 can show before the whole file has loaded. The new copy is checked, and you see if the original already had fast web view.",
};
