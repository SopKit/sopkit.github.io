import type { ManualToolContent } from "../../tool-manual-content";

// Written from SerpSnippetPreview.tsx. Widths are tested in tests/unit/serp-snippet-preview.test.ts.
// Sources: developers.google.com/search/docs/appearance/title-link and /snippet; screamingfrog.co.uk/seo-spider/issues/
export const content: ManualToolContent = {
	whatItIs: `See how a title, address and meta description would look as a Google result, and whether they are likely to be cut off. The preview changes as you type and measures the text in pixels, because the space is limited by width and not by a number of letters.

## Why counting characters misleads

Letters differ in width. Two titles, both set in the 20-pixel Arial used here:

- WOMEN'S WARM WINTER COATS AND JACKETS: 37 characters, 467 pixels.
- Little fill-in list: fifty illicit tidbits till July: 52 characters, 328 pixels.

The shorter one is much wider. A rule such as "60 characters" is a rough average that fails for capitals and for a brand full of w and m.

## The example, cut and repaired

The page opens with a bakery title of 80 characters that measures 762 pixels. The preview stops it after "Oven" and an ellipsis, so the brand name is lost. Dropping the brand and one "and" leaves "Sourdough Bread for Beginners: Times, Weights, Oven Settings", at 567 pixels. That is still 6 too wide, which a character count of 60 would have passed. Replace "for Beginners" with "Basics" or cut a word elsewhere and it fits.

The habit worth keeping is simpler than the arithmetic: put the words people search for first, and whatever you can afford to lose last.

## Where do 561 and 985 come from?

Not from Google. Its documentation says there is no limit on the length of a title or a description, only that the text is shortened as needed, typically to fit the width of the device. The defaults here are the widths at which the Screaming Frog crawler gives a warning: 561 pixels for titles and 985 for descriptions. Treat them as a sensible estimate. If you prefer another figure, change it under Limits.

A description of 985 pixels is roughly 155 characters of ordinary English. Some results also show a date in front of the text, which leaves less room.

## The preview is not a promise

Google may show something else entirely. It builds the title from several sources, including your title element, the main heading on the page and og:title. The text underneath is taken mostly from the page itself, and your description is used when it describes the page better than any passage would. Different searches can bring up different snippets for one page.

So write the description as a fair summary with the details a searcher needs, such as price, place, date or what is included. A list of keywords gives Google a reason to choose other text.

## Phone view

On a phone, titles usually wrap to a second line before they are cut, so the Phone tab shows two lines and drops the pixel verdict. Fonts, icons, dates, ratings and site links are left out. Text in Hindi, Tamil, Arabic or Chinese is measured with the fonts on your own device, so its width can differ a little from one computer to the next.`,
	features: [
		"Live preview for desktop and phone widths",
		"Pixel width, character count and room to spare for each line",
		"Shows the exact point where the text would be cut",
		"Limits you can change, with the source of the defaults stated",
		"Copies the title and description as ready HTML",
		"Turns the page address into the breadcrumb style used in results",
	],
	howToUse: {
		name: "How to preview a search result",
		steps: [
			{ name: "Enter the title", text: "Type over the sample in Page title and watch the bar beneath it." },
			{ name: "Add the address and description", text: "Fill in Page address and Meta description." },
			{ name: "Check both views", text: "Switch between Desktop and Phone. On desktop, the line under the preview says whether anything is likely to be cut." },
			{ name: "Copy", text: "Press Copy both as HTML and paste the two tags into the head of your page." },
		],
	},
	faqs: [
		{ question: "How long can a title tag be?", answer: "As long as you like, but only about 561 pixels of it are likely to show on a desktop result. That is around 50 to 60 characters for most English titles." },
		{ question: "What is the best meta description length?", answer: "Aim for a complete sentence or two inside about 985 pixels, near 155 characters. Google sets no limit and cuts the text to fit the screen." },
		{ question: "Why does Google show a different title from mine?", answer: "It builds titles automatically and may prefer the main heading or other text when the title element is vague, stuffed or the same on many pages." },
		{ question: "Does a cut-off title hurt ranking?", answer: "Google does not describe length as a problem in itself. The cost is that people cannot read the end, so nothing important should be there." },
		{ question: "Is this what my result will look like exactly?", answer: "No. It is close in font, size and colour, but Google changes its layout, adds dates or images, and may write its own title and snippet." },
	],
	seoDescription: "Preview your title and meta description as a Google result, measured in pixels for desktop and phone. See where the text is cut and copy both tags.",
};
