import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This online teleprompter scrolls your script at a speed set in words per minute and shows how long is left. Paste the text, press Start, and read the line between the two arrows. It runs in the browser on a laptop, tablet or phone, with no account and no watermark.

## Why words per minute

Many prompters have a speed dial from 1 to 10. The same dial setting reads faster in small type than in large type, because more words pass for each centimetre of scroll. Here you set the reading speed itself. The page measures which words landed on which line, then moves the text so that the word due at each moment is at the reading line. Change the font size, the margins or the window and the lines are measured again, while the speed you read at stays the same.

The sample script on the page has 121 words. At 130 wpm that is 121 ÷ 130 minutes, or 56 seconds, and the timer says 0:56. Fitting the sample to 0:30 sets 242 wpm. In two test runs at that speed the script ended within 0.6 seconds of the half-minute, counted from the click on Start with the countdown off.

Lines are not all the same length, so a strict version would lurch at every short line. The movement is evened out over a few words on each side. The word you should be reading can therefore sit up to about a line away from the arrows, but the total time stays exact.

## Finding your speed

The page starts at 130 wpm, which is only a place to begin. Read one paragraph aloud at your normal pace, time it, and divide its words by the minutes. You can also do it by feel: if you keep waiting for the next line, press Up; if you are chasing the text, press Down. Each press is 5 wpm, and the time left changes with it.

If the slot is fixed, type its length in Fit to a length. A 650 word speech in 4:30 needs 144 wpm. If the answer falls outside 40 to 300 wpm, the page tells you so, because the script is what needs changing.

## Setting up for the camera

- Prompter glass: the glass reverses the image, so turn on Mirror left to right. If the screen lies the other way up under the glass, use Flip top to bottom as well.
- No glass: put the window as close to the lens as you can, narrow the text with Side margins so your eyes travel less, and move the Reading line position towards the lens.
- Distance: raise the font size until you can read it from where you will stand, not from where you sit now. The page warns you when the two colours you picked are too close to read.

## Pausing and going back

Tap the text or press Space to stop, and again to go on. While it is paused you can scroll by hand, and it carries on from wherever you leave it. Dragging or the mouse wheel also works while it is moving. Every line break in the script starts a new paragraph, and each one appears under Jump to a paragraph with the time at which you reach it. To repeat a take, press Left to go back to the start of the paragraph you are in.

A presentation clicker that sends Page Up and Page Down will also step through the paragraphs.

## What it does not do

- It does not listen to you. The text moves at the speed you set, whether or not you keep up.
- It does not record video or sound. Use your camera app or recorder next to it.
- It does not sync between devices. The script is saved in this one browser, and clearing the browser's site data deletes it, so keep the original.
- It counts words by the spaces between them. For Chinese, Japanese and Thai it uses the browser's own word splitting, so the count is less exact.

The screen is kept awake from Start until the script ends, where the browser allows it. A phone in low battery mode may refuse, and the line under the controls says so when that happens. Some phone browsers do not let a page go full screen. In that case the prompter fills the browser window instead.`,
	features: [
		"Speed in real words per minute, from 40 to 300, that does not change with font size or window width",
		"Total time, time left and the time at which each paragraph starts",
		"Fit to a length: enter 4:30 and the speed is worked out from your word count",
		"Mirror left to right for prompter glass, and flip top to bottom",
		"Font size, line height, side margins, reading line position and colours, with a contrast warning",
		"Keyboard control for start, speed, lines, paragraphs, mirror and full screen",
		"Script and settings saved in your browser as you type, and the screen kept awake where the browser allows it",
	],
	howToUse: {
		name: "How to use the teleprompter",
		steps: [
			{ name: "Paste the script", text: "Replace the sample in Paste or type your script. Leave a blank line between paragraphs you may want to jump to." },
			{ name: "Set the speed", text: "Move Words per minute, or type the length you need in Fit to a length and press Set speed." },
			{ name: "Make it readable", text: "Adjust Font size, Side margins and Colours from the distance you will read at. Turn on Mirror left to right for prompter glass." },
			{ name: "Start", text: "Press Start or Start full screen. The countdown gives you time to look up at the camera." },
			{ name: "Adjust while reading", text: "Press Space or tap to pause, Up and Down to change speed, and Left to repeat the paragraph." },
		],
	},
	faqs: [
		{
			question: "How long will my script take to read?",
			answer: "Divide the words by your speed. 650 words at 130 wpm take 5 minutes. The page counts the words and shows the time as Reading time.",
		},
		{
			question: "What speed should I set on a teleprompter?",
			answer: "Your own speaking speed. Read a paragraph aloud, time it and divide its words by the minutes. Start from that number and change it 5 wpm at a time.",
		},
		{
			question: "How do I mirror the text for a glass prompter?",
			answer: "Turn on Mirror left to right, or press M. The text looks reversed on the screen and reads normally in the glass.",
		},
		{
			question: "Can I control it without touching the screen?",
			answer: "Yes, from a keyboard: Space, the arrows, Home, M and F. A clicker or remote that sends Page Up and Page Down moves between paragraphs.",
		},
		{
			question: "Will my script still be there tomorrow?",
			answer: "Yes, in the same browser on the same device, unless you clear its site data or used a private window. It is not uploaded, so it will not appear on your other devices.",
		},
		{
			question: "Does it follow my voice?",
			answer: "No. It scrolls at the speed you set and does not use the microphone. Pause it, or drag the text back, if you stop talking.",
		},
		{
			question: "The movement makes me uncomfortable. Is there another way?",
			answer: "Turn on Move line by line, not smoothly. The text then steps one line at a time. It is on from the start if your device asks for reduced motion.",
		},
	],
	seoDescription:
		"Online teleprompter that scrolls at a real words-per-minute speed. Paste a script, see the time left, mirror the text and control it from the keyboard.",
};
