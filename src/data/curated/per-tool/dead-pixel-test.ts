import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A dead pixel test fills your whole screen with one plain colour at a time, so a single dot that shows the wrong colour stands out. Press Start the test, look over the black screen, then click, tap or press space for white, red, green, blue, cyan, magenta, yellow and 50% grey. The box that names the colour fades after 4 seconds, so nothing covers the picture while you look.

One dot is small. On a 27-inch monitor with 2560 × 1440 pixels it is about 0.23 mm wide, so go close, look slowly along the edges and corners, and wipe the screen first. Dust is the usual false alarm.

## Dead, stuck or hot

Every pixel mixes three tiny lights: red, green and blue. The kind of fault depends on which of them have stopped responding.

- Dead: all three are off. The dot is black on every colour and cannot be seen on the black screen.
- Stuck: one or two never switch off. The dot is red, green, blue or a mix of two, and is clearest on black.
- Hot: all three never switch off. The dot is white on every colour. Monitor makers usually call this a bright pixel, and some of them use "stuck" for it too.
- Partly dead: one or two never switch on, so the dot appears only on colours that need the missing light.

You do not have to work this out yourself. In the "Dead, stuck or hot?" panel, pick how the dot looks on black and on white. The answer comes with a picture of how that dot should look on all eight full colours, so you can check it.

## Worked example

You see a red dot on the black screen, and on the white screen it disappears. Red light on black means the red part is stuck on. No missing light on white means green and blue still work. The panel answers "Stuck pixel: red always on" and predicts a yellow dot on green, a magenta dot on blue and a white dot on cyan, because red light adds to each of those. On red, magenta and yellow the dot is hidden, since red is lit there anyway.

Now take a cyan dot on white that cannot be seen on black. White without red is cyan, so the red part is off for good. That dot turns black on the red screen and is hidden on green, blue and cyan.

## What the patterns are for

- Checkerboard: black and white squares of one device pixel each. It should look like smooth grey. Waves or blur mean the picture is being scaled, which happens when the resolution set in the system is not the panel's own.
- Checkerboard, swapped: the same squares reversed, so each pixel is tested lit and unlit.
- Grid: lines one pixel wide, including the outermost row and column. A missing edge line means part of the picture is cut off, which is common on TVs with overscan.
- Gradients: 256 steps of grey, red, green and blue. On a screen 2560 pixels wide each step is 10 pixels wide and hard to see. Broad stripes are banding.
- Uniformity: a dark and a light grey that show clouding, darker corners and tinted areas. Look at these from your normal distance, not from close up.

## The stuck pixel flasher

This optional part covers a stuck pixel with a small square of fast random colours. It can help a stuck pixel start working again, but often it does nothing, and it is not meant for black dots. It stays locked until you accept a seizure warning, because fast flashing is dangerous for some people. The square is 60, 100 or 140 pixels wide, you can move it by dragging or with the arrow keys, and it stops after 10 to 60 minutes. A small area lowers the risk of a seizure but does not remove it. Do not press or rub the panel to free a pixel; that can cause new damage.

## Limits and common mistakes

- Night light, reading modes and automatic colour adjustment tint the whole picture. Switch them off before you judge grey.
- Safari on iPhone does not allow full screen for web pages. The colour then fills the browser window instead, and turning the phone sideways lets you check the strips that the browser's bars covered.
- On wide-gamut screens the browser converts colours, so the red, green and blue screens can contain a little of the other lights. Black and white are not affected, and the diagnosis uses only those two.
- The page cannot see your screen. You have to spot the dot, and a screenshot will not show it, because the picture sent to the panel is correct.

If you find a fault, take a close photo and read the pixel policy for your model before you ask for an exchange. Makers often count bright and dark dots separately and accept more dark ones.`,
	features: [
		"Nine full-screen colours changed by click, tap, arrow keys or space, with keys 1 to 9 for direct access",
		"The on-screen box fades after 4 seconds, and H keeps it hidden",
		"Works out dead, stuck, hot and partly dead pixels from how the dot looks on black and white",
		"Checkerboard, grid and gradient patterns drawn pixel for pixel at any display scaling",
		"Dark and light uniformity greys for clouding, tint and darker corners",
		"Fills the browser window where full screen is not available, such as Safari on iPhone",
		"Keeps the screen awake during a test in browsers that support it",
	],
	howToUse: {
		name: "How to check a screen for dead pixels",
		steps: [
			{ name: "Prepare the screen", text: "Wipe off dust, turn the brightness up and switch off night light or other colour filters." },
			{ name: "Start the test", text: "Press Start the test, or pick one colour or pattern from the list to open it directly." },
			{ name: "Look at each colour", text: "Check the whole area from close up. Click, tap, or press space or an arrow key for the next screen, and Esc or Exit to leave." },
			{ name: "Name the fault", text: "In the Dead, stuck or hot? panel, choose how the dot looks on the black screen and on the white screen, and read the result." },
			{ name: "Decide what to do", text: "For a stuck pixel you can read the seizure warning and try the Stuck pixel flasher. For a dead one, check the maker's pixel policy." },
		],
	},
	faqs: [
		{ question: "What is the difference between a dead pixel and a stuck pixel?", answer: "A dead pixel gives no light and is black on every colour, so you notice it on white. A stuck pixel has one or more of its red, green and blue parts always on, so you notice a coloured dot on black." },
		{ question: "Can a dead pixel be fixed?", answer: "A truly dead pixel almost never comes back, and replacing the panel is the usual fix. A stuck pixel sometimes recovers, either by itself or after fast colour changes, but nobody can promise it." },
		{ question: "How do I test an iPhone or iPad for dead pixels?", answer: "Open this page in Safari and tap Start the test. iPads can show it in full screen. On an iPhone the colour fills the browser window, so check once upright and once sideways to cover the areas under the browser bars." },
		{ question: "Is the flashing square safe?", answer: "Not for everyone. Flashing light can trigger seizures in people with photosensitive epilepsy, so do not use it if you or anyone who can see the screen may be sensitive. Nothing flashes until you tick the warning, and nobody should look at the square while it runs." },
		{ question: "How long should I run the stuck pixel flasher?", answer: "Start with 10 or 20 minutes, then look at the black and white screens again. If an hour changes nothing, more flashing is unlikely to help." },
		{ question: "Why does the checkerboard look wavy or blurred?", answer: "The picture is being scaled before it reaches the panel. Set the display to its native resolution in the system settings, and on a TV turn off overscan or choose the just-scan picture size." },
		{ question: "Will one dead pixel get my monitor replaced under warranty?", answer: "It depends on the maker and the model. Many accept a small number of dark pixels and are stricter about bright ones, so look for the pixel policy of your exact model and check the shop's return period too." },
	],
	seoDescription: "Dead pixel test with nine full-screen colours and one-pixel patterns. Find a faulty dot, then learn from its colour whether it is dead, stuck or hot.",
};
