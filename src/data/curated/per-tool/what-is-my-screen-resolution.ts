import type { ManualToolContent } from "../../tool-manual-content";

// Written from ScreenResolutionTool.tsx and src/lib/dev/screen-info.ts, tested in tests/unit/url-net-tools.test.ts.
// Source: developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio (page zoom changes the ratio, pinch zoom does not)
export const content: ManualToolContent = {
	whatItIs: `The large number on this page is the resolution of the screen that this window is on, width by height in real pixels. If the size has a common name, such as Full HD or QHD, you see that too.

## Why other pages show a smaller number

Many checkers print what the browser calls the screen width. That is not the panel. Browsers count in CSS pixels, which take the display scaling of your system into account.

A 15-inch Windows laptop shows it well. Its panel has 1920 × 1080 pixels, and Windows enlarges everything to 125 % so that text is readable. The browser then reports a screen of 1536 × 864. Multiplied by 1.25, that is 1920 × 1080 again. This page does the multiplication for you and lists the smaller size as "Size in CSS pixels".

Phones scale even more, usually two to three times. That is why a website sees a phone as about 400 pixels wide although the maker advertises more than 1000.

## The other lines

- Shape is the ratio of the sides. 16:9 is a normal monitor, 16:10 many laptops, about 21:9 an ultrawide, 19.5:9 a modern phone.
- Display scaling is the enlargement set in the system. At 200 %, two screen pixels stand side by side for one CSS pixel.
- Browser window is the area this page has right now. Designers call it the viewport. It changes when you resize the window.
- Usable area is the screen without the taskbar or menu bar.
- Colours says if the screen can show more than the ordinary sRGB range, and if it is in HDR mode.

## When the number can be off

Page zoom changes what the browser reports. In Chrome and Edge, the zoom is recognised and taken out, with a note. In Firefox and Safari this is not possible, so press Ctrl+0, or Cmd+0 on a Mac, before you trust the result.

A Mac draws its picture at twice the size you pick under Displays and then shrinks it to the panel. If you chose "More Space", the page shows the size of that drawing, which is larger than the panel. The exact panel size is in Apple's technical specifications for your model.

If the monitor runs below its best setting, for example 1080p on a 4K screen, you see 1080p, because the browser knows only the current mode. On Windows, open Settings, System, Display and look for the resolution marked as recommended.

With two monitors, only the one with this window is measured. Drag the window to the other and the numbers change.

## Resolution is not size or sharpness

1920 × 1080 can be a 13-inch laptop or a 32-inch monitor. How sharp the picture looks depends on the pixels per inch, for which you also need the diagonal. A browser cannot measure that.`,
	features: [
		"Real pixels of the screen, with display scaling worked in",
		"Common name of the size, from XGA to 8K",
		"Size in CSS pixels and scaling, for web designers",
		"Current size of the browser window, live while you resize it",
		"Notes about page zoom, Mac scaling and a second monitor",
		"Copies all values as text",
	],
	howToUse: {
		name: "How to check your screen resolution",
		steps: [
			{ name: "Set the zoom back", text: "Press Ctrl+0 on Windows and Linux or Cmd+0 on a Mac." },
			{ name: "Read the number", text: "Your screen resolution shows width × height. The name of the size is below it." },
			{ name: "Measure another monitor", text: "Drag the browser window there. The values follow." },
			{ name: "Pass it on", text: "Copy all puts every line on the clipboard, for a bug report or a designer." },
		],
	},
	faqs: [
		{ question: "Is my screen 1080p, 2K or 4K?", answer: "1920 × 1080 is 1080p and 3840 × 2160 is 4K. 2K is used loosely, mostly for 2560 × 1440. The name below the number tells you which one you have." },
		{ question: "Why does it not match the box of my monitor?", answer: "The system may be running at a lower resolution, the page may be zoomed, or the picture is scaled on a Mac. The notes under the list say so when it can be noticed." },
		{ question: "What is a device pixel ratio?", answer: "The number of screen pixels per CSS pixel in one direction. With a ratio of 2, a picture needs twice the width in pixels to look sharp." },
		{ question: "What size should a wallpaper have?", answer: "The large number at the top. On a phone, make it a little larger, because the system moves and crops wallpapers." },
		{ question: "Can I change the resolution here?", answer: "No website can. Use the display settings of your system." },
	],
	seoDescription: "See your screen resolution in real pixels, corrected for display scaling, plus browser window size, shape and pixel ratio. Reset the page zoom first.",
};
