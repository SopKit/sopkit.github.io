import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This reaction time test measures, in milliseconds, how long you take to press after a signal. You get five rounds, either with a panel that changes on screen or with a beep, and then your median, mean, best round and spread.

In each round you wait between 2 and 5 seconds. The length is random, so you cannot learn the rhythm. In the Visual test the panel goes from a pale box with a dashed edge, an outlined circle and the word "Wait" to a solid block of colour with a filled square and the word "PRESS". You do not need to tell red from green: brightness, shape and text all change together. In the Sound test nothing on screen moves, and you react to a short beep.

## A worked example
Suppose your five rounds are 168, 184, 198, 213 and 257 ms. Put in order, the middle one is 198, so the median is 198 ms. They add up to 1,020, so the mean is 204 ms. The best round is 168 ms and the spread, slowest minus best, is 89 ms. The single slow round pulled the mean up by 6 ms and left the median alone. That is why the median is the figure shown largest and the fairest one to compare from day to day.

## How the timing works
Two moments matter: when the signal appears and when you press.

- For the panel, the clock does not start when the page asks for the change. It starts one frame later, when the browser has drawn the changed panel and passed it on. A test that starts its clock at the request adds that waiting time to your score.
- For the beep, the sound is scheduled on the audio clock, and the browser's report of what is being played at that instant gives the moment the beep left the output.
- For your press, the test uses the time stamped on the event itself: the moment the mouse button, finger or key goes down, not when it comes up.

A press before the signal does not count and the round is repeated. The same goes for a press less than 100 ms after it, because that press must have started before the signal. World Athletics uses the same 0.1 second limit for false starts in the sprints. If nothing is pressed for 3 seconds, or you leave the page, that round is repeated as well.

## What your screen and mouse add
No web page can see when the screen lights up or how long a mouse takes to report a click. Both delays are inside your figure. At 60 Hz one frame lasts 16.7 ms, and at 144 Hz it lasts 6.9 ms, so a faster screen shows the signal in finer steps. In a laboratory study, David Woods and colleagues measured their own equipment: the 60 Hz monitor added 11.0 ms and the gaming mouse 6.8 ms on average, 17.8 ms in total. Your equipment will differ. Bluetooth headphones can add far more to the Sound test, so use wired ones or the built-in speaker.

## How your result compares
The same study (Woods and others, Frontiers in Human Neuroscience, 2015) tested 1,469 adults aged 18 to 65. The mean visual reaction time was 231 ms as measured, or 213 ms with the equipment delay removed. The youngest group averaged 218 ms and the oldest 239 ms, a rise of about half a millisecond per year of age. People practised 20 times and then did 120 trials with a different picture, so treat these as a guide and not a pass mark.

Expect the Sound test to be quicker. Jain and others (International Journal of Applied and Basic Medical Research, 2015) found this in 120 medical students who pressed the space bar for a beep and for a red circle.

## Limits and common mistakes
- One round says little. In the Woods study the same person typically varied by about 40 ms from one trial to the next, so two runs of five can differ by 20 ms through chance alone.
- Compare like with like. A phone, a trackpad and a wired mouse report a press at different speeds, so use the same device each time.
- Do not aim for the shortest wait. Guessing early only repeats the round.
- This is a simple reaction: one signal, one response. Driving and most games also need a decision, which takes longer.
- The result is not a medical or fitness-to-drive assessment.`,
	features: [
		"Five rounds with a random wait of 2 to 5 seconds before each signal",
		"Visual test and Sound test, with a separate saved best score for each",
		"Works with a mouse, touch, a pen, the space bar or Enter",
		"Starts the clock after the changed panel has been drawn, and reads the press time from the event itself",
		"Flags presses made before the signal, or less than 100 ms after it, and repeats that round",
		"Shows every round with the median, mean, best round and spread",
		"Changes brightness, shape and text at the same time, so it does not depend on telling colours apart",
	],
	howToUse: {
		name: "How to test your reaction time",
		steps: [
			{ name: "Pick a signal", text: "Choose Visual or Sound. For Sound, press Play test beep first and set a comfortable volume." },
			{ name: "Start the test", text: "Click or tap the large panel that says Start the test, or move to it with Tab and press Space. It now says Wait or Listen." },
			{ name: "React", text: "Press as soon as the panel says PRESS or you hear the beep. If you see Too early, press again to repeat that round." },
			{ name: "Finish five rounds", text: "Press the panel after each result to start the next round, up to Round 5." },
			{ name: "Read your results", text: "Look at the median first, then the spread. Use Copy results to save the figures, or press the panel to go again." },
		],
	},
	faqs: [
		{
			question: "What is a good reaction time in milliseconds?",
			answer:
				"In a study of 1,469 adults by Woods and others (2015), the mean for a visual signal was 231 ms on a computer with a gaming mouse and a 60 Hz monitor. The youngest group averaged 218 ms and the oldest 239 ms. A median near those figures is ordinary on a computer; a slower screen or mouse makes it look higher.",
		},
		{
			question: "Why is my result different on another reaction test site?",
			answer:
				"Sites start the clock at different points. One that starts it when the page asks for the colour change, instead of after the frame is drawn, adds that waiting time to your score. The device, the screen's refresh rate and chance also shift the result.",
		},
		{
			question: "Why does it say Too early when I did press after the change?",
			answer:
				"Presses less than 100 ms after the signal are rejected, because the movement must have begun before you could have seen or heard it. The round is repeated and the press is added to the Early presses count.",
		},
		{
			question: "Am I faster on a phone or on a computer?",
			answer:
				"You are the same; the equipment is not. A touchscreen, a mouse and a keyboard each take a different time to report a press, and that is part of the figure, so compare only results from the same device.",
		},
		{
			question: "How many times should I take the test?",
			answer:
				"Three or more runs of five give a steadier picture than one, because single trials by the same person vary by about 40 ms. Compare the medians of the runs, not the best single rounds.",
		},
		{
			question: "Where is my best score saved?",
			answer:
				"In this browser on this device only, separately for Visual and Sound. Clear saved best removes the score for the test you are on, and clearing the browser's site data removes both.",
		},
		{
			question: "Why do I hear no beep in the Sound test?",
			answer:
				"Check the volume, the phone's silent switch and whether the tab is muted, then press Play test beep. If the browser refuses to play sound, the page tells you so and you can use the Visual test.",
		},
	],
	seoDescription: "Test your reaction time in milliseconds over five rounds, by sight or sound. See the median, mean, best and spread, with early clicks caught.",
};
