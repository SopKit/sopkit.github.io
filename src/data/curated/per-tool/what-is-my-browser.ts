import type { ManualToolContent } from "../../tool-manual-content";

// Written from BrowserDetectTool.tsx and src/lib/text/dev/client-hints.ts, tested in tests/unit/url-net-tools.test.ts.
// Sources: learn.microsoft.com/en-us/microsoft-edge/web-platform/how-to-detect-win11, webkit.org/blog/17333, chromium.org/updates/ua-reduction
export const content: ManualToolContent = {
	whatItIs: `The name and version of the browser you are using right now stand at the top of this page, together with your operating system. Below are the details that a support team usually asks for, and one button copies them all.

A result looks like this, from the Chromium browser used to test the page: "Chromium 142 on Linux", version 142.0.7444.175, engine Blink, processor Intel or AMD (x86) 64-bit.

## Name, engine and why both matter

There are dozens of browsers, but three engines draw nearly all web pages. Chrome, Edge, Opera, Brave, Vivaldi and Samsung Internet share Blink. Firefox has Gecko. Safari has WebKit, and so do nearly all browsers on an iPhone or iPad, even if they are called Chrome or Firefox.

If a site looks wrong in Edge and in Chrome, it is one fault and not two. If it is wrong only on an iPhone, changing to another browser there will hardly help.

## What cannot be known

Browsers give away less than they used to, to make it harder to recognise people. The page has a section for this, "What your browser does not tell a website". The usual gaps:

- Windows 10 or 11: Chrome, Edge and Opera tell a site on request. Firefox writes the same text on both, so only "10 or 11" is honest.
- macOS: Safari and Firefox say 10.15 on every newer Mac.
- iPhone and iPad: since version 26, Safari writes an older iOS number on purpose. The page then says "or later".
- iPad: it introduces itself as a Mac. Only its touch screen gives it away.
- Linux: the name of the distribution is not passed on.

Pages that show you a precise macOS version for Safari are guessing. To read the true number, look in the system settings: Settings, System, About on Windows, or Apple menu, About This Mac.

## Is my browser up to date?

This page shows your version but does not compare it with the newest one. The browser itself knows best. In Chrome and Edge, open the menu, Help, About. In Firefox, open the menu, Help, About Firefox. Both look for an update while that window is open. Safari is updated together with the system.

An old version matters for security more than for looks. Banks and government sites sometimes refuse browsers that no longer get updates.

## For people who test websites

Do not build decisions on the name. Test for the feature you need, for example with CSS.supports() or by checking that a function exists. The name can be changed by the user, by an extension or by the browser itself.`,
	features: [
		"Browser name, full version and engine",
		"Tells Windows 10 and 11 apart in Chrome, Edge and Opera",
		"Recognises Brave and iPads that present themselves as a Mac",
		"Lists what your browser keeps to itself",
		"Window size, language, time zone and cookies for a bug report",
		"One button copies everything as text",
	],
	howToUse: {
		name: "How to check your browser version",
		steps: [
			{ name: "Open the page in that browser", text: "Links in apps such as Instagram open in a browser of their own, so copy the address into the one you want to check." },
			{ name: "Read the top line", text: "It says the name, the main version number and the system." },
			{ name: "Send it to support", text: "Press Copy for a support request and paste the text into your mail or ticket." },
		],
	},
	faqs: [
		{ question: "Why does it say Chrome when I use another browser?", answer: "Smaller browsers built on Chromium often present themselves as Chrome so that sites do not lock them out. Brave is recognised because it has a check of its own." },
		{ question: "Why does my iPad appear as a Mac?", answer: "iPads ask for the desktop version of sites and send the text of a Mac. The page looks at the touch screen to tell them apart." },
		{ question: "Which browser am I using on my phone?", answer: "Usually Chrome on Android and Safari on an iPhone, unless you changed it. Samsung phones also come with Samsung Internet." },
		{ question: "Does JavaScript have to be on?", answer: "Yes. If you can read a browser name at the top, it is on." },
		{ question: "Is this information saved?", answer: "No. It is read by a script on this page and shown to you. It leaves your device only if you copy and send it." },
	],
	seoDescription: "See your browser name, full version, engine and operating system, ready to copy for support. Also says what browsers hide, such as the macOS version.",
};
