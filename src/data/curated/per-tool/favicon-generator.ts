import type { ManualToolContent } from "../../tool-manual-content";

// Written from FaviconGeneratorTool.tsx and favicon.ts. The .ico file was opened with a separate image library to check its sizes.
// Google's size advice: developers.google.com/search/docs/appearance/favicon-in-search
export const content: ManualToolContent = {
	whatItIs: `Make a complete favicon set from your logo, from one to three letters, or from an emoji. You get a real favicon.ico with three sizes inside, the PNG files that phones and search engines ask for, a web app manifest, and the lines to paste into your page.

## What is in the ZIP

- favicon.ico with 16, 32 and 48 pixel pictures
- favicon-16x16.png, favicon-32x32.png and favicon-96x96.png
- apple-touch-icon.png, 180 pixels
- icon-192.png and icon-512.png for Android and installed web apps
- site.webmanifest with your site name and colour
- head-tags.html with the link tags
- favicon.svg, only when you add an SVG and leave its shape and background alone

If all you need is the .ico, favicon.ico only saves that one file.

## A PNG renamed to .ico is not an icon

Several online generators hand out a PNG with its name changed. Most browsers forgive that. Windows shortcuts and older programs may not, and there is only one size inside. An ICO file has its own header, followed by a list of the pictures it holds. The one made here was opened in a separate image library, which found all three sizes.

## Designing for 16 pixels

A browser tab gives your brand 16 by 16 pixels, 256 dots in all. The preview shows the icon at real size on a light and a dark tab, which is the check that matters.

- Use the symbol from your logo and leave the company name out.
- One letter is readable, two are tight, three rarely work.
- A dark logo with no background vanishes on a dark tab. Switch on Coloured background to give it a tile.
- A logo that is not square is centred, never stretched. Space around the logo adds a margin.

Emoji are drawn with the font of the device you are using now. An icon made on an iPhone therefore looks different from one made on Windows, but once saved it is a picture and every visitor sees the same one.

## Putting it on your site

Unzip the set into the top folder of your site, so that yoursite.com/favicon.ico opens the icon, then paste the tags into the head of every page. On WordPress, Settings > General > Site Icon takes the 512 pixel file on its own.

The home screen icon is always a full square without see-through parts, since the phone rounds the corners itself.

Google asks for a square favicon and recommends one larger than 48 by 48 pixels for search results, which is why the set includes the 96 pixel file. A new icon can take days or weeks to appear there. In your own browser, an old icon often stays until you open the .ico address directly and reload it.`,
	features: [
		"A real multi-size favicon.ico with 16, 32 and 48 pixel pictures",
		"PNG icons for tabs, search results, iPhone, Android and installed apps",
		"Start from an image, up to three letters, or an emoji",
		"Actual-size preview on a light and a dark browser tab",
		"Your SVG logo is included unchanged as favicon.svg",
		"Manifest with your site name, and link tags ready to copy",
		"Logos that are not square are centred, not stretched",
	],
	howToUse: { name: "Make a favicon", steps: [
		{ name: "Choose a source", text: "Open Letters, Emoji or Image. For Image, add an SVG or a picture of 512 pixels or more." },
		{ name: "Set the look", text: "Adjust the background, Rounded corners, and Size or Space around the logo." },
		{ name: "Check it at real size", text: "Look at the 16 pixel icon in the light and dark tabs." },
		{ name: "Download the set", text: "Press Download set (ZIP), or favicon.ico only." },
		{ name: "Install it", text: "Unzip into the top folder of your site and paste the lines from Copy tags into the head." },
	] },
	faqs: [
		{ question: "What size should a favicon be?", answer: "Offer several: 16, 32 and 48 pixels in favicon.ico, 180 for Apple devices, and 192 and 512 for Android. Start from artwork of at least 512 pixels, or an SVG." },
		{ question: "Do I still need favicon.ico?", answer: "It is worth having. Browsers and other programs request /favicon.ico by themselves even when no tag mentions it, and a missing file fills your server log with errors." },
		{ question: "Why does my favicon not change?", answer: "Browsers keep icons for a long time. Open the address of favicon.ico, reload it there, then close and reopen the tab. A private window shows the new one straight away." },
		{ question: "Can I convert a JPG logo?", answer: "Yes, but a JPG has no transparency, so its background comes along. Make the background transparent first for a cleaner icon." },
		{ question: "Can a favicon be an emoji?", answer: "Yes. Choose Emoji, type or pick one, and it is saved as a picture. Keep the set you download, because another device would draw it differently." },
		{ question: "Is my logo uploaded?", answer: "No. The icons and the ZIP are made in your browser." },
	],
	seoDescription: "Make a favicon from a logo, letters or an emoji: a real multi-size .ico, PNG icons, an Apple touch icon, a manifest and the HTML tags in one ZIP.",
};
