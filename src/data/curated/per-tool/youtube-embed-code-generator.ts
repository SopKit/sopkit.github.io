import type { ManualToolContent } from "../../tool-manual-content";

// Parameters: developers.google.com/youtube/player_parameters. Privacy mode, autoplay views, error 153: support.google.com/youtube/answer/171780
export const content: ManualToolContent = {
	whatItIs: `Paste a YouTube link and copy the iframe code that puts the video on your web page. You can set where it starts and stops, let it fill the width of the page, turn captions on, or use the privacy-enhanced address.

Any address works: a normal watch link, a youtu.be link, a Short, a live stream, an old embed code, or the eleven-character ID alone. If the link already carries a time, the code uses it. From https://youtu.be/jNQXAC9IVRw?t=5 you get a player that begins at five seconds.

## Error 153 and how this code avoids it

YouTube asks for the address of the page a player stands on. When a site hides it, visitors see a black box with "error 153" in place of the video. The code from this page contains referrerpolicy="strict-origin-when-cross-origin", which sends that address. If you still get the error, a header on your own site (Referrer-Policy: no-referrer) or a plugin is overruling it. Opening the embed address straight in a browser tab gives the same error and proves nothing.

## What the switches do

- Privacy-enhanced mode swaps the domain for youtube-nocookie.com. YouTube says that a view there does not influence what it recommends to the viewer. The player still loads from Google when the page opens, so a privacy notice should mention it.
- Repeat needs a trick: the player loops one video only when that video is also named as its own playlist. The code adds this.
- Start by itself is always silent, because browsers block videos that begin with sound. YouTube does not add these plays to the view count.
- Captions on from the start works only if the video has captions.
- If your link belongs to a playlist, one more switch lets the player go on with it.

## Size

"Fill the width of the page" is right for most sites. It keeps the shape of 16 to 9 on phones and wide screens without extra CSS. Choose a fixed size when a mail builder or an old editor removes styles, and the vertical one for Shorts.

The code also has loading="lazy", so the player is fetched when the reader scrolls near it. That matters: a YouTube player is heavy, and three of them at the top make a page slow.

## What you can no longer change

Older guides mention modestbranding, showinfo, theme and autohide. YouTube has switched all four off, so this page does not offer them. You also cannot embed a video whose owner has turned embedding off, or one with an age limit: the player shows a message with a link to YouTube. Press Show the player to find out before you publish.`,
	features: [
		"Reads watch, short, Shorts, live and embed addresses, or an old embed code",
		"Start and stop times as 90, 1:30 or 1h2m3s",
		"Responsive code, five fixed sizes and one for vertical video",
		"Referrer setting that prevents error 153",
		"Correct looping, muted autoplay, captions and hidden controls",
		"The preview contacts YouTube only after you press the button",
	],
	howToUse: {
		name: "How to embed a YouTube video",
		steps: [
			{ name: "Paste the link", text: "Put it in the first box and write the Title of the video for people who use a screen reader." },
			{ name: "Set Start at and Stop at", text: "Leave them empty to play the whole video." },
			{ name: "Choose the Size and the Player switches", text: "The code on the page changes with every choice." },
			{ name: "Copy code", text: "Paste it in the HTML view of your editor, or in a Custom HTML block in WordPress." },
		],
	},
	faqs: [
		{ question: "Why does my embedded video show error 153?", answer: "The page did not tell YouTube where the player stands. Use the code with referrerpolicy from here and check that your site does not send a no-referrer header." },
		{ question: "How do I make the embed responsive?", answer: "Choose Fill the width of the page. The code then uses width 100% and an aspect ratio, so it needs no wrapper." },
		{ question: "Can I hide the related videos at the end?", answer: "Not completely. YouTube decides what appears when a video ends. A stop time a few seconds before the end, or Repeat, avoids the end screen." },
		{ question: "Does youtube-nocookie mean no cookies at all?", answer: "No. YouTube describes it as a mode in which views do not shape recommendations. It does not promise that nothing is stored once somebody presses play." },
		{ question: "Can I embed a Short?", answer: "Yes. Paste its address and pick the vertical size, 315 by 560." },
	],
	seoDescription: "Make YouTube iframe code with start and stop times, responsive size, captions, loop and privacy mode. Includes the setting that avoids error 153.",
};
