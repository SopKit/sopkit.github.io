import type { ManualToolContent } from "../../tool-manual-content";

// Tested against image.pollinations.ai on 30 December 2026: sizes, corner logo, response headers and the FREE_LIMIT answer.
export const content: ManualToolContent = {
	whatItIs: `Describe a picture in words, choose a style and a shape, and an AI model draws it, free and without an account. The drawing is done by an outside service called Pollinations. SopKit sends your words there when you press the button, and shows what comes back.

## The limits, as we measured them

On 30 December 2026 we made test pictures without an account and got this:

- one picture every 45 seconds for each internet connection, shared by everybody on it
- at most about 590,000 pixels, which is 768 by 768 or 1,024 by 576. A request for 1,920 by 1,080 came back as 1,024 by 576
- the name pollinations.ai in small letters at the bottom right
- a JPG file after 2 to 6 seconds, drawn by a model named sana

The page offers only shapes that come back at the size it names. If you ask too early, it tells you how many seconds are left. Pollinations may change these rules at any time, and then the message on the page will say what it answered.

## Writing a description that works

Say what is there, then where, then in what light. Compare:

- a boat
- a red wooden boat on a calm lake at sunrise, mist on the water, seen from the shore

The first leaves everything to the model. The second leaves little. Keep to one main subject, and put what matters most at the front. Style adds a few words before yours, and the page shows the whole line that will be sent, so you can take over the wording yourself with None, use my words only.

Letters inside a picture, exact numbers of things and hands are weak points of such models. For a sign with text, make the picture without it and add the words in an image editor.

## Getting the same picture again

Every picture has a seed, a number that sets its starting point. The same words, shape and seed gave us the same picture twice. To improve a result, press Use these settings again and change one word: the composition often stays close. To see something new, clear the seed.

## What leaves your device

Your description, the size and the seed go to Pollinations, and like any website it also sees your internet address. The finished picture comes back as a file and stays in the open page until you close it. Do not describe a private person, and leave out names, addresses and anything confidential.

## Using the result

Look closely before you publish, since invented details are part of how these models work. Say that a picture is AI-made where readers might take it for a photograph of a real event. Rules on rights in such pictures differ between countries, so for a logo or a book cover, ask before you rely on one.`,
	features: [
		"No account and no payment, within the limit of the outside service",
		"Five shapes that are delivered at the stated size",
		"Seven styles, or your own words untouched",
		"Shows the exact text before it is sent",
		"Seed number to repeat or vary a picture",
		"Countdown until the next free picture",
	],
	howToUse: {
		name: "How to make a picture from text",
		steps: [
			{ name: "Fill in Your words", text: "Name the subject, the place and the light, or press one of the examples." },
			{ name: "Choose Style and Shape and size", text: "The line Will be sent shows the full description." },
			{ name: "Press Make the picture", text: "It usually takes a few seconds. Cancel stops the wait." },
			{ name: "Save the file", text: "Do it before you close the page, since nothing is stored." },
		],
	},
	faqs: [
		{ question: "Is it really free?", answer: "Yes, for one picture every 45 seconds. Pollinations offers pictures without that limit to people who get a key on its own site. This page has no field for one." },
		{ question: "Which AI model draws the pictures?", answer: "Pollinations decides. In our test the answer named a model called sana." },
		{ question: "Can I remove the small logo in the corner?", answer: "The free service adds it to every picture, and there is no setting for it here. Leave some space at the bottom right if you plan to crop." },
		{ question: "Why does it say that I have to wait when I made nothing?", answer: "The limit counts the internet connection. In an office, a school or on mobile data, somebody else may have used the last turn." },
		{ question: "Why was my description refused?", answer: "The service may block some subjects, or be busy. Say it in other words, and try again after a minute." },
		{ question: "Can I get a larger picture?", answer: "Not from the free service. An image upscaler can enlarge the file, but it cannot add detail that was never drawn." },
	],
	seoDescription: "Turn a description into an AI picture up to 1,024 by 576 pixels, free, by way of Pollinations. One every 45 seconds, with a small logo in the corner.",
};
