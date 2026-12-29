import type { ManualToolContent } from "../../tool-manual-content";

// Size rules: developers.facebook.com/docs/sharing/webmasters/images,
// linkedin.com/help/linkedin/answer/a521928 and ogp.me, read 30 December 2026.
export const content: ManualToolContent = {
	whatItIs: `Make the picture that appears when someone shares a link to your page. It is 1200 × 630 pixels, the size Facebook recommends as a minimum for sharp previews, and LinkedIn asks for at least 1200 × 627, so one file serves both.

Type the page title, add your site name on the second line, pick two colors or a photo, and download. The starting design saves as a JPEG of about 60 KB. The same picture as PNG is about 765 KB, because the soft color glow compresses poorly there.

## Putting it on your page

Upload the file to your own site, then name it in the head of the page:

- og:image holds the full address of the file, starting with https.
- og:image:width and og:image:height hold 1200 and 630, so the preview can be drawn before the file has loaded.
- og:image:alt describes the picture in words. The Open Graph specification says to add it whenever there is an image.

For X, add the tag twitter:card with the value summary_large_image to get the wide version.

## Limits that decide whether a preview appears

Facebook ignores pictures under 200 × 200 and shows a small square below 600 × 315. Files may be up to 8 MB there and up to 5 MB on LinkedIn. Both read the picture from your server, so it must be reachable without a login.

## Text that still reads in a small card

In a chat or a feed the picture is often shown at a quarter of its size. Four to eight words are plenty, since the page title usually stands right below it as text anyway. Keep the wording different from the title, or use the space for a chart, a product photo or a face.

## Old picture still showing?

Sites store the preview when a link is first shared. After a change, enter the page address in Facebook's Sharing Debugger or LinkedIn's Post Inspector to have it read again, or give the new file a new name.`,
	features: [
		"Fixed 1200 × 630 canvas for og:image",
		"Title and second line with a size that adapts to the length",
		"Photo or two-color background, with a slider to darken a photo behind the text",
		"JPEG, PNG or WebP, with the file size shown after saving",
		"Lowers JPEG quality by itself if a file would pass LinkedIn's 5 MB",
	],
	howToUse: {
		name: "How to make a link preview image",
		steps: [
			{ name: "Write the text", text: "Put the short title in Headline and your site name in Second line." },
			{ name: "Set the look", text: "Change Background and Glow, or add a photo and drag it into place." },
			{ name: "Save the file", text: "Leave File type on JPEG for photos and gradients and press Download 1200 × 630." },
			{ name: "Link it", text: "Upload the file to your site and add its address to the og:image tag of the page." },
		],
	},
	faqs: [
		{ question: "Does every page need its own image?", answer: "No, one general picture is better than none. Articles and products gain the most from their own." },
		{ question: "Can I use WebP for og:image?", answer: "Some services still fail to show it. JPEG or PNG is the safer choice for previews." },
		{ question: "Why is my text cut off in some apps?", answer: "Some chat apps show a square from the middle of the picture. Choose Center under Align text and keep the lines short if that matters to you." },
		{ question: "Does this tool add the tags to my site?", answer: "No, it only makes the picture. The meta tag generator on this site writes the tags for you to paste." },
		{ question: "Is a larger picture better?", answer: "Not for previews. 1200 × 630 is enough for sharp cards on phones, and larger files load more slowly for the service that reads them." },
	],
	seoDescription: "Make a 1200 × 630 Open Graph image with a title, site name, colors or photo. Explains the og tags and the 5 MB and 8 MB limits. Saves JPEG or PNG.",
};
