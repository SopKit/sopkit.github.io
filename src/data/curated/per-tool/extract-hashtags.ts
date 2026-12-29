import type { ManualToolContent } from "../../tool-manual-content";

// Tag rules checked against the 65 hashtag cases in X's open twitter-text
// library (conformance/extract.yml) and tests/unit/text-lines-engine.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Paste one caption or a few hundred posts and get the hashtags on their own, without the text around them. Repeated tags are merged, and you can have them one per line, in a row ready for a caption, or with a count of how often each was used.

## What comes out of the sample

Three lines are filled in. The first ends with #OpenSource #WebDev, the second with #opensource and a Hindi tag, #हिन्दी, and the third says "Issue #42 is fixed" followed by a link that ends in #fixes. The result is #OpenSource, #WebDev and #हिन्दी: three different tags, four in total.

Each thing that was left out has a reason:

- #opensource is the same tag as #OpenSource, so it is counted but not listed twice. The first spelling is kept.
- #42 is an issue number. Tags made only of digits are skipped unless you turn that switch off.
- #fixes belongs to a web address, where it marks a place on the page. Web addresses are ignored completely.

## Rules for where a tag ends

A tag starts at # and runs through letters, digits and underscores in any language, vowel signs included. A space, a hyphen or an emoji ends it, so #open-source gives #open. "C#" and "word#tag" are not tags, because the sign has to stand at the start.

We ran these rules against the 65 hashtag examples in twitter-text, the library that X publishes, and got the same tags in all of them. Other networks may draw the line elsewhere, for instance at emoji.

## What people use it for

- Collect the tags from your last twenty posts with the count setting and see which ones you repeat every time.
- Take the tags from an old caption and reuse them, separated by spaces.
- Paste the counted list into a spreadsheet. The tag and the number are separated by a tab, so they land in two columns.

Colour codes are the one common false hit: #fff and #1a2b3c in a page about design look exactly like tags.

The tool reads only the text you paste; it cannot open a profile or tell you how popular a tag is. For names after an @ sign, use Extract Mentions. To turn plain words into tags, use the hashtag formatter.`,
	features: [
		"Finds tags in any script, including Hindi, Arabic and Japanese",
		"Merges #Tag and #tag, or keeps them apart if you prefer",
		"Skips number-only tags and the # part of web addresses",
		"Output one per line, separated by spaces or commas, or with counts",
		"Separates tags written without a space, such as #one#two",
		"Shows how many different tags there are and how many in total",
	],
	howToUse: {
		name: "How to extract hashtags from text",
		steps: [
			{ name: "Paste the posts", text: "Put captions, comments or an export into Posts or captions." },
			{ name: "Choose the output", text: "Pick Separated by spaces for a new caption, or With counts, most used first to compare tags." },
			{ name: "Extract", text: "Press Extract hashtags and copy the list, or download hashtags.txt." },
		],
	},
	faqs: [
		{ question: "Are hashtags case sensitive?", answer: "The large networks treat #OpenSource and #opensource as the same tag. Capitals still help readers and screen readers to separate the words, so the first spelling found is the one listed." },
		{ question: "Why was only part of my hashtag found?", answer: "A hyphen, full stop, space or emoji ends a tag. #open-source is read as #open, which is also what X makes of it." },
		{ question: "Can it pull hashtags from an Instagram link?", answer: "No. Copy the caption text itself; the tool does not load pages from any network." },
		{ question: "How do I find my most used hashtags?", answer: "Paste many captions at once and set Output to With counts, most used first." },
		{ question: "Can I keep tags like #100?", answer: "Yes. Turn off Skip number-only tags such as #42." },
	],
	seoDescription: "Pull every hashtag out of captions or posts, merged and counted. Reads Hindi and Arabic tags whole and ignores # signs inside web addresses.",
};
