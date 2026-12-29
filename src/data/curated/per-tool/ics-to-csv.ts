import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn a calendar file into a table with title, start, end, place and description of each event. Then you can filter it in a spreadsheet, add up hours or print it as a list.

## Example

An event for a workshop on 8 January 2027 becomes a row: Workshop,2027-01-08T10:00:00Z,2027-01-08T11:00:00Z.

## Reading the times

- With a Z at the end, the time is UTC. In India, add 5 hours and 30 minutes
- Without a Z, it is the local time of the zone in the column start_tzid, for example Asia/Kolkata
- Only a date, as 2026-01-06, means the whole day. The end of such an event is the day after the last one, as the standard has it

## Repeating events take one row

A weekly meeting is stored once, with a rule such as FREQ=WEEKLY in the column rrule. The table shows the first date and the rule, not each meeting. If you want to count hours over a year, you have to multiply yourself. Single meetings that were moved appear as rows of their own, with the original date in recurrence_id.

## Getting the file

Google Calendar: Settings, Import and export, Export gives a ZIP with one ICS for each calendar. In Outlook on the desktop, File, Save Calendar. In Apple Calendar, File, Export.

A calendar tells a lot about people. Remove descriptions and names of guests before you pass the table on. Guests are not part of it here.`,
	features: [
		"Title, start, end, place and description",
		"Time zone in a column of its own",
		"Rules of repeating events",
		"Handles whole days",
		"Can be turned back with CSV to ICS",
	],
	howToUse: {
		name: "How to convert ICS to CSV",
		steps: [
			{ name: "Export the calendar", text: "Unpack the ZIP if you got one." },
			{ name: "Open the ICS", text: "Or paste its content." },
			{ name: "Run it", text: "Press Run iCalendar to CSV." },
			{ name: "Use the table", text: "Open events.csv in a spreadsheet and sort by start." },
		],
	},
	faqs: [
		{ question: "How do I compute the length of an event?", answer: "In Excel, turn both times into dates and subtract. T and Z have to be removed first." },
		{ question: "Are tasks included?", answer: "No, only events." },
		{ question: "Is the calendar from an invitation mail readable too?", answer: "Yes, the attachment invite.ics works." },
		{ question: "Why are there events I deleted?", answer: "Some programs export cancelled events as well." },
	],
	seoDescription: "Convert an ICS calendar to CSV with title, start, end, place, description, time zone and repeat rule. For Google, Outlook and Apple exports.",
};
