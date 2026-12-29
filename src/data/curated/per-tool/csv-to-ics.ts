import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn a table of dates into an ICS file and import it into Google Calendar, Outlook or Apple Calendar. A timetable, a holiday list or a tournament plan is entered in one go.

## Which columns are needed

A title and a start. The tool knows the names summary, title, subject and event for the title, and start, date or start date for the start. An end, a place, a description and a rule for repeating events are optional. The columns of a Google Calendar import, Subject, Start Date, Start Time, End Date, End Time and All Day Event, work without any change.

## Dates

2026-12-30 14:30 is always clear. For dates with slashes, say whether the day or the month comes first. 05/01/2027 is 5 January in India and 1 May in the United States.

A date without a time makes an event for the whole day. With an End Date column, the last day counts: a trip from 30 to 31 January is shown on both days.

## Time zones

A time without a zone means the clock on the wall. The event is at 14:30 wherever the reader is. For a class or an exam in one place, that is right. For a call between countries, add the difference: 2027-01-08T14:30:00+05:30, or write UTC with a Z at the end.

## Repeating events

The column rrule takes the usual rules, such as FREQ=WEEKLY;COUNT=10 for ten weeks.

Import into a new, empty calendar first. If something is wrong, you delete that calendar and not 80 single events.`,
	features: [
		"Reads tables made for Google Calendar",
		"Whole days and events with times",
		"Day first or month first",
		"Rules for repeating events",
		"Names the row with an unclear date",
	],
	howToUse: {
		name: "How to convert CSV to ICS",
		steps: [
			{ name: "Prepare the table", text: "One event per row, column names on top." },
			{ name: "Set the date order", text: "Day first or Month first, for dates with slashes." },
			{ name: "Run it", text: "Press Run CSV to iCalendar." },
			{ name: "Import", text: "In Google Calendar: Settings, Import and export. In Outlook and Apple Calendar, open the file." },
		],
	},
	faqs: [
		{ question: "Can I add a reminder?", answer: "Not in the file. Set a standard reminder for the new calendar." },
		{ question: "Will changes in my table update the calendar?", answer: "No. An import is a copy. A calendar that updates itself needs a subscription to an address." },
		{ question: "Why does Google refuse to import?", answer: "Most often the end lies before the start. The tool checks this and names it." },
		{ question: "How do I get a table out of a calendar?", answer: "With the ICS to CSV converter." },
	],
	seoDescription: "Convert a CSV of events to an ICS file for Google Calendar, Outlook and Apple Calendar. Whole days, times, places and repeating events.",
};
