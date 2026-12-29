import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A hue shift turns every color in a picture by the same angle on the color wheel, so reds can become greens and blues can become oranges in one step. Enter the angle in degrees, press Shift hue, and greys, black and white stay as they were.

The wheel has 360 degrees. Red sits at 0, yellow at 60, green at 120, cyan at 180, blue at 240 and magenta at 300. Add your angle to the color you have and you know what you get.

## Example with exact codes

Three colors, each turned by 120 degrees with the default method:

- #FF0000 (red) becomes #00FF00 (green).
- #3366CC (blue) becomes #CC3366 (raspberry).
- #E63946 (coral red) becomes #46E639 (bright green).

Compare the pairs and you can see the principle. The three channel values are the same, only dealt out to different channels. Saturation and lightness in the HSL model therefore do not change.

## Two methods with different results

Color wheel (HSL) rotates the pure hue. Colors stay as strong as they were, but their visible brightness can jump, because a green at full strength looks much lighter than a red.

Keep brightness (CSS hue-rotate) uses the matrix from the CSS filter standard, the same one browsers apply for hue-rotate(). It tries to hold brightness steady and gives up saturation for it. Red turned by 120 degrees ends as the dark green #007100. Use it to preview a CSS effect or when light and dark areas must keep their balance.

## Finding the angle you need

Look up the hue of the color you have and the hue you want, for example with a color picker, and subtract. From a blue at 220 to a green at 140 is -80 degrees. Turning by -80 or by 280 gives the same picture. A shift of 180 gives the opposite color for everything.

## Where it works and where it does not

- Product color variants, icons, illustrations and backgrounds are good candidates, since few people know their real colors.
- Everything moves together. Turn a red car to blue and the driver's skin turns as well. For one object, cut it out or mask it in a photo editor first.
- Greys, black and white have no hue, so no angle can color them. Use a colorize tool for a grey picture.
- JPG photos can show blotches in smooth areas after a large turn, because JPG stores color more coarsely than brightness. Start from a PNG if there is one.
- A shift of 0 or 360 leaves colors unchanged, but a JPG is still compressed again.`,
	features: [
		"Any angle from -360 to 360 degrees, with decimals",
		"Color wheel method that keeps HSL saturation and lightness exactly",
		"CSS hue-rotate method that gave the same codes as the filter in Chrome in our check",
		"Greys, black, white and transparency remain unchanged",
		"Saves in the original format or as PNG, JPEG, WebP or AVIF",
	],
	howToUse: {
		name: "How to shift the hue of an image",
		steps: [
			{ name: "Add your image", text: "Drop or choose a file in the Image box." },
			{ name: "Enter the angle", text: "Type the Hue shift (degrees). Positive numbers go from red towards green, negative ones from red towards magenta and blue." },
			{ name: "Pick a method", text: "Use Color wheel (HSL) for strong colors, or Keep brightness (CSS hue-rotate) to match a CSS filter." },
			{ name: "Run and save", text: "Press Shift hue, check the preview and press Download." },
		],
	},
	faqs: [
		{ question: "How many degrees turn red into blue?", answer: "240 degrees, or -120, which is the same position on the wheel. Red to green is 120." },
		{ question: "Why does my result look different from Photoshop?", answer: "Hue sliders in photo editors usually go from -180 to 180 and work like the color wheel method. Small differences come from the color profile, since browsers work in sRGB." },
		{ question: "Can I change only one color in the picture?", answer: "Not with this tool, because the angle applies to all pixels. Select the color or the object in a photo editor and shift only that." },
		{ question: "Why did a yellow turn into a dark blue that looks much heavier?", answer: "HSL counts both as equally light, although the eye sees yellow as far brighter than blue. Try the method that keeps brightness." },
		{ question: "Is a hue shift reversible?", answer: "Nearly, with the color wheel method: run the result with the negative angle and values differ by a rounding step at most. The CSS method clips strong colors, so part of it cannot be undone." },
	],
	seoDescription: "Turn all colors of a picture around the color wheel by an exact angle. Red plus 120 degrees gives green, and greys, black and white never change.",
};
