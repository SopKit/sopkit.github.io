import type { ManualToolContent } from "../tool-manual-content";

// Hand-written page content for tools added in the 2026-11-15 growth pass.
export const NEW_UTILITY_TOOLS_CONTENT: Record<string, ManualToolContent> = {
	"time-zone-converter": {
		whatItIs: `This converter takes one date and time in a source time zone and shows the same moment in every zone you add, with each zone's UTC offset, its short name for that date (EST or EDT, GMT or BST) and a day marker when the converted time falls on the previous or next calendar day. Below the list, a 24-column meeting planner lines up every hour of the chosen day across all zones so you can see at a glance when everyone is inside normal working hours.

## How the conversion is done

The page uses the time-zone database built into your browser through the Intl API, the same data the operating system uses for its clock. Nothing is looked up on a server, and there is no hand-made offset table that could go stale. To turn a wall-clock time such as 09:00 in Asia/Kolkata into an exact instant, the converter tries the zone's offsets from the day before and the day after, then keeps only the candidate that reads back as 09:00 when formatted in that zone. That check is what makes daylight-saving changes come out right.

## Daylight-saving edge cases

Two awkward cases are handled and explained on screen instead of silently guessed:

- Skipped times. In New York on 8 March 2026 clocks jump from 02:00 to 03:00, so 02:30 never happens. The page says so and reads it as 03:30 EDT, the time a clock would show.
- Repeated times. On 1 November 2026 New York clocks go back from 02:00 to 01:00, so 01:30 happens twice. The converter uses the first occurrence (01:30 EDT, 05:30 UTC) and tells you it did.

Zones that do not observe daylight saving, such as Asia/Kolkata (UTC+5:30) or Asia/Tokyo (UTC+9), keep one offset all year. Half-hour and 45-minute offsets, such as Nepal's UTC+5:45, are shown exactly.

## A worked example

You are in Bengaluru and want to call colleagues in New York and London on Monday 16 November 2026. Enter 2026-11-16, 19:00 and Asia/Kolkata. New York shows 08:30 EST on the same day, London 13:30 GMT. In the meeting planner, the outlined columns mark hours where every zone falls between 09:00 and 18:00 local time. For Kolkata and London alone, the 15:00, 16:00 and 17:00 IST columns are outlined (09:30 to 11:30 in London). Add New York and no column is outlined: New York reaches 09:00 only at 19:30 IST, after the Kolkata working day. The planner then helps you pick the least bad compromise, such as 19:00 IST, which is 13:30 in London and 08:30 in New York. Select a column header to move the source time to that hour.

## Reading the meeting planner

- Each column is one hour of the selected date in the source zone, and every row shows that same instant in another zone.
- Bold cells are inside 09:00 to 18:00 local time; the window is fixed and does not know about weekends or public holidays.
- A screen reader announces a day shift for cells that fall on another date.

## What is saved

The zones you add are kept in your browser's local storage so the list is there next time. Clearing site data, or a private window, starts from the default list of UTC, New York, London and Kolkata. Copy as text puts a plain list of every converted time on the clipboard, ready to paste into an invitation or a chat.

## Limits

The converter is only as current as your browser's time-zone data. When a country changes its rules at short notice, an out-of-date browser may show the old offset until it is updated. The 09:00 to 18:00 window is a convention, not anyone's actual calendar.`,
		features: [
			"Converts one date and time into any number of IANA time zones at once",
			"Shows UTC offset, the zone abbreviation for that date and a ±1 day marker",
			"Flags daylight-saving gaps and repeated hours instead of silently guessing",
			"24-hour meeting planner that outlines hours inside 09:00–18:00 in every zone",
			"Searchable zone list from the browser's own time-zone database",
			"Remembers your zone list in this browser and copies results as plain text",
		],
		howToUse: {
			name: "How to convert a time between time zones",
			steps: [
				{ name: "Set the source time", text: "Pick the Date and Time, or press Now. From time zone starts on your device's zone; type a city to change it." },
				{ name: "Add zones to compare", text: "Type a city in Add a time zone and press Add, or tap one of the quick-add city buttons." },
				{ name: "Read the converted times", text: "Each row shows the local time, the date, the offset and a day marker when the date differs." },
				{ name: "Find a meeting slot", text: "In Meeting planner, look for outlined columns where every zone is bold, then select the column header to use that hour." },
				{ name: "Share the result", text: "Press Copy as text and paste the list into your invite or message." },
			],
		},
		faqs: [
			{ question: "Does it handle daylight saving time automatically?", answer: "Yes. Offsets come from your browser's built-in time-zone database for the exact date you pick, so a March or November date shows the offset in force on that day. Skipped and repeated hours are flagged on the page." },
			{ question: "What happens if I enter a time that does not exist?", answer: "On the night clocks spring forward, an hour is skipped. The page tells you the time does not exist in that zone and shows it as the clock would read after the jump, for example 02:30 becomes 03:30 EDT in New York on 8 March 2026." },
			{ question: "What time is 9 AM IST in New York?", answer: "In November, after US clocks go back, 09:00 in India is 22:30 the previous day in New York (EST, UTC−5). Between mid-March and early November it is 23:30 the previous day (EDT, UTC−4)." },
			{ question: "Why are the zones named like Asia/Kolkata instead of IST?", answer: "Abbreviations are ambiguous: IST is used for India, Ireland and Israel. IANA names identify one place and its full rule history, so the converter uses them for input and shows the abbreviation alongside." },
			{ question: "Is anything sent to a server?", answer: "No. Conversions run in your browser with the Intl API. Your list of zones is saved only in this browser's local storage." },
		],
		seoDescription: "Convert a date and time between any time zones with correct daylight saving handling, see UTC offsets, and find shared working hours for a meeting.",
	},

	"pomodoro-timer": {
		whatItIs: `The Pomodoro Technique, devised by Francesco Cirillo in the late 1980s, breaks work into fixed focus sessions separated by short breaks, with a longer break after every few sessions. This timer runs that cycle for you: 25 minutes of focus, a 5-minute short break, and a 15-minute long break after every fourth focus session. Every length, and the number of sessions before the long break, can be changed.

## Why the countdown stays accurate in a background tab

Browsers slow down timers in tabs you are not looking at, sometimes to one update a minute. A timer that counts its own ticks drifts badly when that happens. This one records the exact clock time at which the current phase will end and compares against the system clock on every update. If the tab was asleep when a session ended, the timer notices as soon as it wakes and finishes the phase at the right moment. With automatic start switched on it can even catch up several phases at once, timing each one from when the previous one really ended.

## What you see and hear

- A large countdown, a progress bar and a badge naming the current phase (Focus, Short break or Long break).
- The countdown in the browser tab title, so you can see it from another tab.
- An optional beep when a phase runs out: three short tones made with the Web Audio API, no sound file downloaded.
- Optional desktop notifications. The browser asks for permission only when you switch the option on; if you refuse, the option stays off and the page tells you how to allow it later.
- Dots showing how many focus sessions are done before the next long break.

Screen-reader users hear each phase change announced, for example "Focus finished. Next: Short break."

## A typical morning

Start a session at 09:00. Focus ends at 09:25 and the short break at 09:30. The fourth focus session runs from 10:30 to 10:55, and the timer then offers a 15-minute long break, so the first full cycle ends at 11:10. That is four sessions and 100 focus minutes, which the Today panel adds up as each one finishes.

## Controls

- Start, Pause and Resume. While the timer panel has keyboard focus, the Space bar does the same.
- Reset puts the current phase back to its full length without changing the session count.
- Skip ends the current phase at once and moves to the next. A skipped focus session is not counted, and skipping focus always leads to a short break.

Changing a length takes effect immediately on an idle timer. If a phase is running or paused, it keeps the length it started with and the next phase uses the new value.

## What is stored

Your settings, the sound and notification choices, and today's totals (focus minutes and completed sessions) are kept in this browser's local storage. Nothing is sent anywhere and there is no account. Totals start again from zero on a new day, based on your device's date. In a private window, or with site data blocked, the timer still works but forgets everything when the tab closes.

## Limits

Notifications need a browser and operating system that allow them; some mobile browsers only show them from installed web apps. Sound needs the page to have been started with a click or key press, which is a browser rule. If the device itself goes to sleep, the alarm fires when it wakes, not before.`,
		features: [
			"Focus, short break and long break phases with editable lengths (25/5/15 by default)",
			"Long break after every fourth focus session, or any number from 1 to 12",
			"Clock-based timing that stays correct when the tab is in the background",
			"Countdown in the tab title, an optional beep and optional desktop notifications",
			"Space bar start and pause, with phase changes announced to screen readers",
			"Today's focus minutes and completed sessions saved in this browser only",
		],
		howToUse: {
			name: "How to use the Pomodoro timer",
			steps: [
				{ name: "Check the lengths", text: "In Settings, keep Focus 25, Short break 5, Long break 15 and Long break every 4, or change them." },
				{ name: "Choose your alerts", text: "Leave Beep when a phase ends on, and switch on Desktop notification if you want an alert in another app." },
				{ name: "Start a focus session", text: "Press Start, or focus the timer panel and press Space. The countdown also appears in the tab title." },
				{ name: "Take the break", text: "When focus ends the timer moves to the break. Press Start again, or turn on Start next phase automatically." },
				{ name: "Review your day", text: "The Today panel shows focus minutes and sessions completed; only sessions that ran to zero count." },
			],
		},
		faqs: [
			{ question: "Will the timer keep running if I switch tabs?", answer: "Yes. It stores the exact end time and checks it against the system clock, so slowed background timers do not make it drift. The phase ends on time and the alert fires when the browser next runs the page." },
			{ question: "Why did I not hear the beep?", answer: "Browsers only allow sound after you interact with the page, and the beep is set up when you press Start. Check that Beep when a phase ends is on and the tab is not muted." },
			{ question: "Does skipping a session count towards my total?", answer: "No. Only focus sessions that run all the way to zero add to the focus minutes and the session count. Skipping focus moves you to a short break." },
			{ question: "Can I change the focus length to 50 minutes?", answer: "Yes. Type 50 in Focus (min); any value from 1 to 180 minutes is accepted. A running session keeps its original length and the next one uses 50." },
			{ question: "Where are my statistics stored?", answer: "Only in this browser's local storage. They are not uploaded, they reset each day, and clearing site data removes them." },
		],
		seoDescription: "Free Pomodoro timer: 25-minute focus sessions with short and long breaks, editable lengths, tab-title countdown, beep and desktop notifications.",
	},
};
