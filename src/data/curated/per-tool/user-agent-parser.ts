import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Every browser sends a line of text about itself with each request, the User-Agent. It is full of names that have not been true for decades, such as Mozilla and "like Gecko". This page says what is behind such a line: the browser, its engine, the system and the kind of device.

When the page opens, it shows the line of your own browser. Paste another one from a server log or a bug report to read that instead.

## What the line no longer tells you
Browsers have cut this text down so that it cannot be used to recognise people. The page points out where that matters:
- Chrome writes "Android 10; K" for every phone and tablet. The real version and model are hidden.
- Windows 11 says "Windows NT 10.0", exactly like Windows 10.
- Safari on a Mac stays at 10.15.7, whatever the system is. An iPad that asks for the desktop site writes the same line.
- Chromium browsers show only the main version, followed by zeros.

So a statistic that shows most phones on Android 10 is not wrong data. It is what the browsers send.

## Robots
Googlebot, Bingbot and others name themselves. Anybody can send the same name, though. To be sure about a visit, look up the IP address the way the search engine describes it.

## What else a page can see
The lower part lists things that every site can read on your device: screen and window size, processor threads, languages and time zone. Nothing is asked for, and nothing is stored here.`,
	features: [
		"Browser, version, engine, system, kind of device and model",
		"Tells you when a value is frozen or hidden and must not be trusted",
		"Recognises search robots and programs such as curl",
		"Examples for iPhone, Android, Windows and Googlebot",
		"Screen, window, threads, memory, languages and time zone of your device",
	],
	howToUse: {
		name: "How to read a User-Agent",
		steps: [
			{ name: "See your own", text: "Open the page. The line of your browser is already there." },
			{ name: "Paste another one", text: "Put a line from a log or a report into the box, or press an example." },
			{ name: "Read the notes", text: "The notes say which parts are hidden or can be faked." },
			{ name: "Copy the result", text: "Copy result takes all rows as text." },
		],
	},
	faqs: [
		{ question: "Why does my new phone show Android 10?", answer: "Chrome sends that for all Android devices since version 110. The true version is only available to sites that ask for it with client hints." },
		{ question: "Can I tell Brave from Chrome?", answer: "Not from this line. Brave sends the same text as Chrome on purpose." },
		{ question: "Should I use the User-Agent to decide what my site shows?", answer: "Better test for the feature you need. The text is easy to fake and changes without notice." },
		{ question: "How do I find my own User-Agent?", answer: "It is in the box when you open the page. The button My browser brings it back." },
		{ question: "Is my address or device data saved?", answer: "No. The values are read by your browser and shown on the page only." },
	],
	seoDescription: "Read any User-Agent line: browser, version, engine, system and device. Notes tell you which parts browsers freeze or hide, such as Android 10; K.",
};
