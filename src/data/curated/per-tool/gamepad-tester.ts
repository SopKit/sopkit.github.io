import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Connect your controller by USB or Bluetooth, press any button, and every button, trigger and stick appears here with its live value. The page then goes past "does it light up": it measures how far each stick drifts when nobody touches it, tells you the smallest dead zone that hides that drift, and shows how evenly the sticks reach their edge.

## Checking buttons and triggers

Press everything once. Each button gets a tick and a press count, and the line "12 of 17 pressed" tells you if you have missed one or if one is dead. A button that counts two presses for one push probably has a worn contact. The triggers are analog, so they show a value from 0.00 to 1.00 and the peak they have reached. Pull each one fully: a peak that stays below 1.00 usually means the trigger no longer reports its full range.

Labels follow the maker of the controller. The same physical position is A on an Xbox pad, Cross on a PlayStation pad and B on a Nintendo pad.

## Measuring stick drift

Press Check drift and take your hands off both sticks. For five seconds the page records each stick's position on every screen frame, then reports three figures.

- Average is the mean distance from the exact centre, as a percentage of full travel.
- Maximum is the furthest it strayed. This is what a game reacts to.
- Dead zone needed is the first whole percentage above the maximum. Set at least this much in your game and the drift disappears.

For scale, the dead zones Microsoft suggests to game developers in its XInput library are 7849 and 8689 out of 32767, which is about 24% for the left stick and 27% for the right. Drift beyond those will show in any game that uses them. Shooters often let you set far less, so a stick that needs 14% can be fine in one game and wander in another.

## Worked example

Suppose the left stick rests at X +0.030 and Y −0.040. The distance from the centre is √(0.03² + 0.04²) = 0.05, so the page shows an average of 5.0% and a dead zone of 6%. If the right stick rests at +0.120 and +0.050, the distance is 0.13: 13.0%, and a dead zone of 14%. The first is harmless in most games. The second is worth a warning, and gets one.

## What circularity means

Press Check circularity, push each stick to the edge and roll it slowly around two or three times. The page splits the circle into 72 directions and keeps the furthest point reached in each. Once 90% of them are covered, it compares that outline with a perfect circle of radius 1 and shows the average error.

A stick that stops at 95% all the way round scores 5.0%. A stick whose corners reach full X and full Y at once traces a square, which works out at about 12%. That is a design choice in some controllers, not a fault. What matters is a dent on one side: check the Reach column and the green outline for a direction that falls short. Other testers calculate this figure in their own way, so compare results only within one page.

## Vibration and update rate

The vibration buttons run the left motor, the right motor or both for one second, so a dead motor is easy to find. Trigger motors get their own button when the browser reports them.

The update rate counts how often new data reaches the page while you move a stick. It is not the controller's polling rate. Chrome checks controllers every 4 milliseconds, so a 1000 Hz pad and a 250 Hz pad can look the same here.

## Limits

- The touchpad surface, motion sensors and adaptive trigger resistance are not tested.
- A reading of exactly zero can mean a perfect stick or a controller that hides small offsets itself.
- Controllers the browser does not recognise are listed as numbered buttons and axes, because the page cannot know which is which.
- Very fast double presses, shorter than one screen frame, can be missed.`,
	features: [
		"Drawing of the pad that lights up as you press, with Xbox, PlayStation or Nintendo labels",
		"Press counter for every button and peak value for both triggers",
		"Five-second drift check with average offset, maximum offset and the dead zone that hides it",
		"Circularity check over 72 directions with average error and shortest and longest reach",
		"Separate tests for the left motor, right motor and, where supported, trigger motors",
		"Several controllers at once, each on its own tab",
		"Plain table of numbered buttons and axes for controllers without a standard layout",
	],
	howToUse: {
		name: "How to test a controller",
		steps: [
			{ name: "Connect and press a button", text: "Plug in or pair the controller, keep this page in front, and press any button. The browser hides controllers until you do." },
			{ name: "Press every button once", text: "Work through the pad until the counter shows them all pressed, and pull both triggers fully to see their peak." },
			{ name: "Check drift", text: "Press Check drift, let go of both sticks for five seconds, then read Dead zone needed for each stick." },
			{ name: "Check circularity", text: "Press Check circularity, roll each stick slowly around its edge two or three times, and press Finish circularity." },
			{ name: "Test vibration", text: "Set the strength, then press Left motor (strong) and Right motor (weak) in turn and feel for each side." },
		],
	},
	faqs: [
		{ question: "Why is my controller not detected?", answer: "Browsers hide a controller until you press a button on it while the page is open, so try that first. If nothing happens, change the USB cable, since some only carry power, or pair the controller again over Bluetooth." },
		{ question: "How much stick drift is normal?", answer: "Most sticks rest slightly off centre, and a few percent is hidden by the dead zone in games. Drift matters once Dead zone needed is larger than the dead zone your game uses." },
		{ question: "Can this page fix stick drift?", answer: "No. It measures the drift so you can set a dead zone that hides it. If the figure keeps growing, the stick needs cleaning or replacing, and it is worth checking your warranty first." },
		{ question: "Does it work with PS5, PS4, Xbox and Switch controllers?", answer: "Yes, if your computer or phone sees the controller and the browser passes it on. The labels change to match the maker, and unrecognised controllers are shown as numbered buttons and axes." },
		{ question: "Why is there no vibration in Firefox or on my iPhone?", answer: "Those browsers do not offer the vibration feature this test uses. Chrome and Edge do, and so does Safari on a Mac from version 16.4." },
		{ question: "What is a good circularity error?", answer: "Closer to zero means the outline is nearer a true circle. An even error all the way round is harmless, while one side that reaches less than the others means you cannot get full speed in that direction." },
		{ question: "Can I measure my controller's polling rate here?", answer: "Not the true rate. The page can only count updates the browser passes on, and Chrome checks every 4 milliseconds, so anything above about 250 a second is invisible to it." },
	],
	seoDescription: "Test any controller online: live buttons, trigger values and sticks, a drift check that gives the dead zone you need, circularity and vibration.",
};
