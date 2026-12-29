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
};
