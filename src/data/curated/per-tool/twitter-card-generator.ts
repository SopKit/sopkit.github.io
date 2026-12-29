import type { ManualToolContent } from "../../tool-manual-content";

// Written from TwitterCardGenerator.tsx, tested in tests/unit/twitter-card-generator.test.ts.
// Source: X's card documentation (summary card and summary card with large image), read from the archived copy of developer.x.com.
export const content: ManualToolContent = {
	whatItIs: `A Twitter card is the box with a picture and a title that X shows when a post contains a link to your page. This generator writes the tags for the two layouts made for ordinary pages, large image and summary. X still uses the old names, so every tag begins with twitter:.

## Large image or summary?

summary_large_image puts a wide picture across the post. Use it when the picture carries the message: an article, a video still, a product.

summary puts a small square picture beside the text. Use it when all you have is a logo or a portrait, which would look stretched or badly cropped across the full width.

X's documentation gives these sizes:

- Large image: shape 2 to 1, at least 300 by 157 pixels, at most 4096 by 4096
- Summary: square, at least 144 by 144 pixels, at most 4096 by 4096
- Both: under 5 MB, in JPG, PNG, WebP or GIF. SVG is not supported.

## You may need only one line

If your page has Open Graph tags, X can take the title, description and picture from them. What Open Graph lacks is the choice of layout. In that case copy the first line alone:

- <meta name="twitter:card" content="summary_large_image">

Write the full set when X should show something different from Facebook, for example a shorter title or a 2 to 1 picture in place of the 1.91 to 1 one.

## The two account tags

twitter:site is the account of the website and twitter:creator that of the author. Neither changes how the card looks to most readers, and both can stay empty. You can type @name, name or a full profile link; https://x.com/nasa becomes @nasa. Usernames have up to 15 letters, digits or underscores, so anything else is left out with a note, because a wrong handle is worse than none.

## Describe the picture

twitter:image:alt is read to people who cannot see the image. It may hold 420 characters, but one sentence that says what is in the picture is enough. "Forty phone chargers laid out in a grid on a workbench" is useful. "Image" and a list of keywords are not.

## If the card does not appear

- The image address must be complete and open without a login.
- The site's robots.txt must not block X's crawler, Twitterbot.
- X remembers a card for a while. An edited page may show the earlier version in new posts at first.

X has altered the look of link cards more than once, including how much of the title and description is visible. The preview here shows what each tag feeds, not the current design. Compose a post with your link, look at the card, and delete the draft; that is the only test that shows today's version.`,
	features: [
		"Large image and summary cards, with X's size limits shown for each",
		"Accepts a handle or a profile link for the account tags",
		"Flags SVG images, incomplete addresses and invalid usernames",
		"Counts the image description against the 420-character limit",
		"Escapes quotes and symbols so the tags stay valid",
	],
	howToUse: {
		name: "How to make a Twitter card for a link",
		steps: [
			{ name: "Pick the layout", text: "Choose Large image or Summary (small square)." },
			{ name: "Write the text", text: "Enter the Title and Description that should appear with the link." },
			{ name: "Add the picture", text: "Give the full Image address and an Image description." },
			{ name: "Copy the tags", text: "Press Copy tags and paste them into the head of the page. Then paste the live link into a draft post to look at the card." },
		],
	},
	faqs: [
		{ question: "Do Twitter cards still work on X?", answer: "Yes. X reads the same twitter: tags, though it has changed how much text the card shows." },
		{ question: "What size should a Twitter card image be?", answer: "For the large layout use a 2 to 1 picture such as 1200 by 600 pixels. For the summary layout use a square of at least 144 by 144." },
		{ question: "Do I need both og and twitter tags?", answer: "You need twitter:card in any case. The title, description and image can come from your og: tags unless you want different ones on X." },
		{ question: "Is the X Card Validator still available?", answer: "X removed the preview from its validator. Pasting the link into a new post shows the card without publishing anything." },
		{ question: "Should I use name or property for twitter tags?", answer: "name, as in X's own examples. Open Graph tags use property." },
	],
	seoDescription: "Create twitter:card tags for a large image or summary card on X. Checks image rules, usernames and the 420-character image description limit.",
};
