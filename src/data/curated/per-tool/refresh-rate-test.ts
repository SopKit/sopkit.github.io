import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This refresh rate test shows how many times per second your browser draws a new picture on the screen you are using, in hertz (Hz). It starts by itself, takes about five seconds, and names the nearest common rate, such as 60, 75, 120, 144, 165 or 240 Hz.

## What your reading means
- About 60 Hz (59.9 is the same thing): one picture every 16.7 ms. This is the usual rate for office monitors, most laptops and TVs. 59.94 Hz is a standard video rate that many screens use in place of exactly 60.
- 75 to 500 Hz: a faster screen, and your browser is using it. At 120 Hz a picture lasts 8.3 ms, at 144 Hz 6.9 ms and at 240 Hz 4.2 ms.
- About 30 Hz: hardly any screen runs this slowly. The page has been halved to save power.
- A number that fits no common rate: a custom rate, an adaptive screen, or a computer too busy to draw evenly. The Confidence line tells you which readings to doubt.

## How it is measured
Before each new picture, the browser tells the page the time. The test records those times, throws away the first half second while the page settles, and ignores any break longer than a quarter of a second, such as a hidden tab. The median gap between pictures gives the length of one frame.

The median alone is not precise enough, because browsers round these times. Take a 144 Hz screen in a browser that rounds to whole milliseconds. The true gap is 6.94 ms, but the page sees gaps of 7 and 6, so the median is 7 and 1000 divided by 7 gives 142.9 Hz. The test therefore counts how many refreshes fit in the whole four seconds and divides by the time, which cancels the rounding. The same screen then reads 144.0 Hz.

A dropped frame is a refresh that passed with no new picture. If a gap lasts two frames, one was dropped, and it is counted without lowering the Hz figure. A few drops while other tabs load are normal. A steady stream means the computer cannot keep up, or something in the background is busy.

## The moving bars
The three bars cross the page at the same speed, but the top one moves 30 times a second, the middle one 60 times and the bottom one at your full rate. On a 60 Hz screen the lower two look alike. On a 120 Hz screen the bottom bar should look clearly smoother. On a 144 Hz screen the 60 fps bar is slightly uneven, because 144 does not divide by 60. If your system asks for reduced motion, the bars wait until you press Start moving bars.

## Why it can be lower than your screen's setting
The test reports the rate your browser draws at. No website can read the setting of the panel itself, and these things pull the two apart:
- Battery saving. Chrome's Energy Saver lowers the rate on battery, and Low Power Mode on an iPhone brings pages down to about 30. Samsung's power saving mode sets the screen to 60 Hz, and Battery Saver on a Pixel turns off Smooth Display.
- A browser limit. Safari has a feature flag named "Prefer Page Rendering Updates near 60fps". While it is on, a 120 Hz screen reads about 60.
- Variable refresh. Windows 11 has a Dynamic setting, MacBook Pro has ProMotion and many phones have an adaptive mode. All of them change the rate to suit what is on screen.

## How to check and change the setting
- Windows 11: Settings, System, Display, Advanced display. Select the monitor, then use Choose a refresh rate. An asterisk marks rates that also change the resolution.
- Windows 10: Settings, System, Display, Advanced display settings, then Refresh rate.
- macOS: Apple menu, System Settings, Displays, then the Refresh Rate menu. Not every display offers a choice.
- Samsung Galaxy: Settings, Display, Motion smoothness. Standard is 60 Hz; High and Adaptive go faster.
- Google Pixel: Settings, Display & touch, Smooth Display.

If a fast monitor offers only 60 Hz in that list, the cable, the port or the chosen resolution is the usual limit, not the browser.

## Limits
The test cannot see a game's frame rate, tell you the highest rate your monitor supports, or show whether the monitor itself skips frames after an overclock. For two monitors, measure each in turn: drag the window across and it measures again.`,
	features: [
		"Reads the rate to one decimal place, so 59.9 and 60.0 Hz can be told apart",
		"Names the nearest common rate from 60 to 500 Hz, or says when nothing fits",
		"Rates its own confidence from how evenly the frames arrived",
		"Counts dropped frames separately, so they do not lower the Hz figure",
		"Keeps a live reading and lists earlier readings from the same visit",
		"Measures again when the window moves to another screen, the tab is shown again or the rate changes",
		"Shows bars at 30 fps, 60 fps and your full rate, with a pause button and support for reduced motion",
	],
	howToUse: {
		name: "How to check your refresh rate",
		steps: [
			{ name: "Open the page and wait", text: "The test starts by itself. Keep the tab in front for about 5 seconds, until Measuring… is replaced by the nearest common rate." },
			{ name: "Read the result", text: "The large number is your rate in Hz. Under Details, check Confidence and Dropped while measuring." },
			{ name: "Compare the bars", text: "Under See the difference, follow one bar with your eyes, then another. Press Start moving bars if they are still." },
			{ name: "Fix a low reading", text: "Under Lower than you expected?, choose Windows, macOS, Android or iOS and follow the steps for your screen." },
			{ name: "Check the change", text: "Press Measure again. The old and new readings are listed under Readings this visit." },
		],
	},
	faqs: [
		{
			question: "Why does my 144 Hz monitor show 60 Hz?",
			answer:
				"Most often the system is still set to 60 Hz. In Windows, open Settings, System, Display, Advanced display and choose the higher rate. If it is not listed, try another cable, another port or a lower resolution, and turn off battery saving.",
		},
		{
			question: "Is 59.9 Hz the same as 60 Hz?",
			answer:
				"In use, yes. 59.94 Hz comes from the North American TV standard and is offered by many screens next to, or in place of, exactly 60 Hz. The difference is one frame about every 17 seconds.",
		},
		{
			question: "What is the difference between Hz and FPS?",
			answer:
				"Hz is how often the screen can show a new picture, and FPS is how many pictures a program makes per second. This page makes one picture for every chance the browser gives it, so here the two are normally equal.",
		},
		{
			question: "Can I test the refresh rate of my phone?",
			answer:
				"Yes, in the phone's browser. Turn off battery saving first, because it lowers the rate on many phones. An iPhone or iPad with a 120 Hz screen can still read about 60 in Safari, because Safari may hold pages near 60 fps.",
		},
		{
			question: "How do I test a second monitor?",
			answer:
				"Drag the browser window fully onto it. The test notices the new screen and measures again. If both monitors look identical to the browser, press Measure again yourself.",
		},
		{
			question: "What causes dropped frames?",
			answer:
				"The computer did not finish a picture in time, so the screen showed the old one again. Busy tabs, a video call, a program working in the background or switched-off hardware acceleration are common reasons.",
		},
		{
			question: "Does G-Sync or FreeSync change the result?",
			answer:
				"Those features mainly follow games. A web page usually runs at the rate chosen in the system settings, but a dynamic or adaptive mode can lower it while little is moving on screen.",
		},
	],
	seoDescription: "Check your screen's refresh rate in Hz in about 5 seconds. See dropped frames, compare 30 and 60 fps with full speed, and fix a low reading.",
};
