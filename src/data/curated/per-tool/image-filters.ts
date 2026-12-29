import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Pick a ready-made look such as Noir, Warm, Cool, Matte or Vintage, or build your own from seven settings, and save the photo with the filter built in. All settings are applied in one pass, so you can combine a look with your own corrections.

## The five looks

- Noir: black and white with 135% contrast. Shadows close up, faces stand out. Good for street photos and strong side light.
- Warm: 45% sepia with 135% saturation. Gray turns to a soft tan, (128, 128, 128) becomes (151, 139, 119). Suits food, evening light and skin.
- Cool: less red, more blue and slightly less color. The same gray becomes (116, 125, 139). Suits snow, glass, steel and early mornings.
- Matte: 75% contrast, a little brighter, 80% saturation. Black becomes a dark gray of 35, so the picture looks like uncoated paper.
- Vintage: 70% sepia with 85% contrast. Brownish and faded, white becomes (236, 236, 226).

Natural changes nothing and is the starting point for your own mix.

## Your own mix

The looks come first, then the numbers in the order shown: brightness, contrast, saturation, grayscale, sepia, invert, blur. The order matters. A gray of 90 at 120% brightness becomes 108. With contrast at 150% it would become 71 instead, because contrast pushes everything below the middle down.

- Brightness multiplies. 120% makes light areas run into white sooner than shadows. For a dark photo, a gamma tool lifts the shadows more gently.
- Contrast works around the middle gray. 110 to 120% is enough for most photos.
- Saturation at 0 gives gray, 100 is unchanged, and above 150 skin turns orange.
- Invert is meant for 0 or 100. At 50% every pixel ends up the same gray.
- Blur is a radius in pixels, up to 40.

These are the same calculations as the filter functions in CSS. If you know a combination from a web page, type the percentages here and you get a file with the same look. We compared five combinations with the browser's own filters on a photo, and no color value differed by more than 3 out of 255.

## A filter for a whole series

Add all photos of an album or product range before you press Apply filter. Each one gets identical settings, and that is what makes a feed look consistent. Photos taken in different light will still differ, so correct the odd one out alone.

## What a filter does not do

It treats every pixel by the same rule. It does not know what is sky and what is skin, does not brighten only the face, and does not repair a blown-out window. The new file also leaves out camera data such as date and location. For comic dots, sketches or two-color looks, open the photo effects page, which changes the drawing and not only the color.`,
	features: [
		"Five looks: Noir, Warm, Cool, Matte and Vintage",
		"Brightness, contrast and saturation from 0 to 300%",
		"Grayscale, sepia, invert and blur in the same pass",
		"Same results as CSS filter functions, saved into the file",
		"Calculated by the page itself, so the look does not depend on your browser",
		"One setting for many photos, with a ZIP download",
		"JPG, PNG or WebP output, by default the format of the original",
	],
	howToUse: {
		name: "How to apply a filter to a photo",
		steps: [
			{ name: "Add your photos", text: "One picture, or a whole series that should match." },
			{ name: "Choose a look", text: "Pick one under Look, or stay on Natural." },
			{ name: "Correct the numbers", text: "Change brightness, contrast or saturation in steps of 10." },
			{ name: "Apply filter", text: "Press the button, check the preview and download. Press Reset to start over from Natural." },
		],
	},
	faqs: [
		{ question: "Which filter suits portraits?", answer: "Warm at normal settings, or Noir if the light comes from one side. Avoid high saturation, because it turns skin orange." },
		{ question: "How do I get a faded film look?", answer: "Choose Matte or Vintage. For more, add grain and a light vignette with the separate tools." },
		{ question: "Can I set how strong a look is?", answer: "Not directly. Use Natural and enter weaker numbers yourself, for example sepia 20 and saturation 110 instead of Warm." },
		{ question: "Why did the bright parts of my photo turn white?", answer: "Brightness and contrast push values past the maximum, and that detail is lost. Go back below 115%." },
		{ question: "Will the filter look the same on every device?", answer: "The file contains the finished colors, so yes, apart from differences between screens." },
		{ question: "Are these the Instagram filters?", answer: "No. They are our own simple mixes of standard color settings, and their recipes are listed on this page." },
	],
	seoDescription: "Apply Noir, Warm, Cool, Matte or Vintage to your photos, or mix brightness, contrast, saturation and sepia yourself. The recipe of every look is listed.",
};
