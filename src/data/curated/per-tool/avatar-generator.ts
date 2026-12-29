import type { ManualToolContent } from "../../tool-manual-content";

// Written from AvatarGenerator.tsx and identicon.ts. The counts and the contrast rule are checked in tests/unit/avatar-generator.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Make a default profile picture from a name, an email address or a user ID. Pattern draws an identicon, the kind of small symmetrical mosaic that GitHub gives to new accounts. Initials puts one or two letters on a coloured tile, as Gmail does. Download PNG or SVG, or paste up to 200 names and take them all in a ZIP.

## The same name always gives the same picture

The text is turned into a number, and that number decides which cells are filled and which colour is used. "priya@example.com" makes the same avatar today, next year and on another computer, and nothing has to be stored to get it back. Capital letters and spaces at the ends make no difference, so "Priya" and "priya" match.

Change one character and the picture changes completely. user1 and user2 look nothing alike, which is the point: in a list of similar names, the avatars tell people apart.

## How unique is it?

The pattern is a 7 by 7 grid whose left half is mirrored onto the right. That leaves 28 cells that can be on or off, or roughly 268 million patterns before colour is counted. Two people in a normal team or forum will not share one. It is a decoration all the same, so never use it as proof of who somebody is.

## Pattern or initials

- Initials suit places where people know each other: a team page, a calendar, a contact list. "Ravi Kumar" becomes RK, and "ravi.kumar@example.com" also becomes RK.
- Patterns suit user names, order numbers and devices, where letters would repeat. In a group of 50 people, several will be sharing initials.

The colour behind initials is darkened until white letters reach a contrast of 4.5 to 1, the usual accessibility minimum for text. If you set your own colour, check that the letters can still be read.

## Using them in an app

SVG is the better file for a website, since it is small and sharp at every size. Use PNG for email, chat tools and app stores. A PNG at 256 pixels covers most profile pictures, including on high-density screens. When people can add a real photo, show the generated one until they do, and give the picture a text alternative with the person's name.

A plain hash such as this one can be guessed by trying names. If an avatar made from an email address is shown in public, someone who already suspects the address could confirm it. Use an internal ID for public pages.`,
	features: [
		"Mirrored pattern or initials from any text",
		"Same input, same picture, on every device",
		"Up to 200 names at once in a ZIP",
		"SVG, or PNG from 64 to 1024 pixels",
		"Square, rounded or round shape",
		"Automatic colours that keep the initials readable",
	],
	howToUse: { name: "Create an avatar", steps: [
		{ name: "Enter a name", text: "Type a name, email or ID. For several, put one on each line." },
		{ name: "Choose the kind", text: "Open Pattern or Initials." },
		{ name: "Set the look", text: "Choose the shape and PNG size. Switch off Colour from the name to use a colour of your own." },
		{ name: "Download", text: "Save the PNG or SVG. With several names, take the ZIP." },
	] },
	faqs: [
		{ question: "Can it draw a cartoon of my face?", answer: "No. It makes patterns and initials from text and does not use a photo." },
		{ question: "Is this the same picture GitHub or Gravatar would show?", answer: "No. The idea is the same, but each service uses its own calculation, so the patterns differ." },
		{ question: "Can I use the avatars in a commercial app?", answer: "Yes. They are plain geometric patterns made from your text, and no credit is needed." },
		{ question: "Which characters give initials?", answer: "The first letter of the first and the last word. A single word gives one letter, and names in other scripts work as well." },
		{ question: "Are the names I paste sent anywhere?", answer: "No. The pictures are drawn in the browser." },
	],
	seoDescription: "Turn names, emails or IDs into identicon patterns or initials. The same text always gives the same avatar. SVG and PNG, up to 200 at once in a ZIP.",
};
