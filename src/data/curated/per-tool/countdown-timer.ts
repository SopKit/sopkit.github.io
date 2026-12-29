import type { ManualToolContent } from "../../tool-manual-content";

// Written from CountdownToDate.tsx. Checked in tests/unit/countdown-timer.test.ts.
export const content: ManualToolContent = {
	whatItIs: `This countdown shows the days, hours, minutes and seconds left until a date you choose. It opens on the next New Year in your own time zone, and you can change the date, give it a name and send it to someone as a link.

## Sharing it

Copy countdown link gives you an address that holds the date and the name. The moment itself is stored in universal time, so friends in Delhi, London and New York all reach zero at the same instant, each seeing the date in local time. That suits a launch, an exam or a flight. It does not suit "midnight wherever you are": for New Year, let each person open the page without a link.

The date and name sit after the # sign in the address, and browsers do not send that part to the website. Your own page keeps them too, so a reload does not lose your countdown.

## What happens in a background tab

Browsers slow down pages you are not looking at, sometimes to one update a minute. A countdown that subtracts one each second then falls behind. This one reads your device's clock at every update and again the moment you return to the tab, so what you see is right even after hours in the background or a night with the laptop closed. It is as exact as your device's clock.

## At zero, and after

When the moment arrives the heading changes to "It is time" and the display starts to count up. Choosing a past date does the same at once, which is handy for "time since we moved in".

There is no alarm. If you need a sound after 10 or 25 minutes, use the Timer tool instead.

## How the days are counted

A day here means the same clock time on the next date. From noon on Saturday, 24 October 2026 to noon on Monday, 26 October is shown as 2 days in London, although the clocks go back that night and 49 hours pass. The box below the countdown gives the exact number of hours, minutes and seconds, including that extra hour.`,
	features: [
		"Counts down to any date and time, or up from a past one",
		"Link that carries the date and name, with nothing saved on a server",
		"Stays correct in a background tab, because every update reads the device clock",
		"One-press countdowns to New Year, midnight, the end of the month and 100 days from now",
		"The same time left in weeks, days, hours, minutes and seconds",
	],
	howToUse: {
		name: "How to count down to a date",
		steps: [
			{ name: "Pick the moment", text: "Set Date and time, or press a ready-made one such as End of this month." },
			{ name: "Name it", text: "Type what you are waiting for under Name. It appears in the heading and in the link." },
			{ name: "Share or keep it", text: "Press Copy countdown link and send it, or bookmark the page as it is." },
		],
	},
	faqs: [
		{ question: "How many days are left until New Year?", answer: "Press New Year and read the first box. It uses your device's date and time zone." },
		{ question: "Does the countdown make a sound at zero?", answer: "No. It changes the heading and starts counting up. The Timer tool has an alarm." },
		{ question: "Will it keep running if I close the page?", answer: "There is nothing to keep running, because the time left is worked out from the date. Open the link or bookmark again and the figure is right." },
		{ question: "Why does my friend see a different time of day?", answer: "The link points to one moment, and each device shows it in its own time zone. The time left is the same for both of you." },
		{ question: "Can I count the time since something happened?", answer: "Yes. Choose a date in the past and the display counts up from it." },
	],
	seoDescription: "Count down the days, hours, minutes and seconds to any date, name the event and share it as a link. Stays right in a background tab. No alarm sound.",
};
