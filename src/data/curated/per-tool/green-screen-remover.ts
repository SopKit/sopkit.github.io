import type { ManualToolContent } from "../../tool-manual-content";

// Measured on a generated 900 x 600 px test photo with an unevenly lit screen,
// where the true outline of the subject was known.
export const content: ManualToolContent = {
	whatItIs: `Remove the green screen from a photo and get a PNG with a transparent background. The tool reads the screen color from the edges of the picture, clears it, softens the outline and takes the green cast off the subject. It also handles blue screens, and it works on still images, not on video.

## Why uneven light is not a problem

A real backdrop is never one green. It is bright where the lamp points and dark in the folds and corners. A tool that compares each pixel with one fixed green keeps the dark parts, and one that is set loosely enough to catch them starts eating the subject.

This one compares hue in proportion to brightness: how green is the pixel for how bright it is? A dark fold and a bright patch of the same cloth score almost alike.

On a test photo whose corners were clearly darker than its middle, the starting settings cleared the whole screen and left all of the subject solid. At a tolerance of 70 instead of 45, about 3% of the subject had begun to turn see-through. So raise it only as far as you need.

## The two sliders that matter

- Tolerance sets how much less green than the screen a pixel may be and still go. Green left in the picture: go up. Holes in the subject: go down.
- Edge softness sets how wide the band of half-transparent pixels is. Hair and motion blur need more, and hard objects such as a product box need less.

Remove green or blue tint from the subject corrects the light that bounces off the screen onto hair, shoulders and glasses. Turn it off if the subject has a real green of its own that turned gray or yellowish.

## Clothes in the screen color disappear

Nothing can separate a green shirt from a green screen by color. Blue is worse in practice, because so many clothes are blue: in our blue test, a navy shirt vanished together with the screen. If that happens, lower the tolerance and expect to repair the picture by hand, or use a background remover that recognizes people instead of colors.

## Shooting so that it works

- Stand a meter or two in front of the cloth. Less green light reaches you, and your shadow falls on the floor and not on the screen.
- Light the screen and the person separately, and pull the folds out as far as you can.
- Save at high quality. Strong JPG compression smears color across the outline, and that shows as a colored fringe.

## A new background in the same step

Add a picture under New background picture and the subject is placed on it. The background is scaled to cover the photo and cropped at the sides or the top and bottom. Without one, the PNG stays transparent and you can place it anywhere.

If the message says that no screen was found, there is too little green or blue along the edges. Choose Use the color below and enter the color yourself. That also makes it work with a purple or pink backdrop. Red, orange and yellow are too close to skin and hair, and white, gray and black have no hue to go by.`,
	features: [
		"Finds a green or blue screen by itself from the edges of the photo",
		"Judges hue in proportion to brightness, so shadows and folds in the cloth are removed too",
		"Soft edges with adjustable width",
		"Takes the green or blue cast off hair and skin",
		"Accepts any other strong color as the screen",
		"Places the subject on a background picture you choose, or leaves it transparent",
	],
	howToUse: {
		name: "How to remove a green screen from a photo",
		steps: [
			{ name: "Add the photo", text: "Drop it on Images. Several photos from the same shoot can go through together." },
			{ name: "Run it once", text: "Leave Screen color on Find it from the edges and press Remove the screen." },
			{ name: "Correct the result", text: "Raise Tolerance if green is left. Lower it if parts of the subject are missing. Change Edge softness if the outline looks hard or hazy." },
			{ name: "Add a background, if you want one", text: "Choose a file under New background picture and press the button again." },
			{ name: "Download", text: "Save the PNG. Its checkered areas are transparent." },
		],
	},
	faqs: [
		{ question: "Can I remove a green screen from a video here?", answer: "No, only from pictures. Video editors have the same function under the name chroma key." },
		{ question: "Why is there a green outline around my subject?", answer: "Pixels on the outline are a mix of subject and screen. Raise Tolerance a little and keep the tint removal switched on." },
		{ question: "Why are parts of my subject transparent?", answer: "They are close to the screen color, or they reflect it, as glasses and shiny fabric do. Lower Tolerance in small steps." },
		{ question: "Is green better than blue?", answer: "Green is brighter and rarer in clothes, which makes it the usual choice. Take blue when the subject is a plant or wears green." },
		{ question: "Does it work without a green screen?", answer: "Only if the background is one strong color. For an ordinary room or street, use a background remover." },
		{ question: "What format is the result?", answer: "PNG at the size of your photo, because JPG cannot store transparency." },
	],
	seoDescription: "Remove a green or blue screen from a photo and save a transparent PNG. Copes with uneven light, cleans green edges, and can add a new background.",
};
