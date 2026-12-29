import type { ManualToolContent } from "../../tool-manual-content";

// Facts checked against cronie's cron.c, entry.c and cron(8) (day rule and clock
// changes), and the IANA time zone data in the browser for New York 2027.
export const content: ManualToolContent = {
	whatItIs: `Enter a cron expression and the time zone of the server to get the exact dates and times of the next 1 to 100 runs, each in local time and in UTC. It is made for questions such as "when does this fire next?", "what is 06:00 on the server in my UTC logs?" and "what happens to the 02:30 job when the clocks change?".

## The night the clocks change

Take a backup set to 30 2 * * * on a server in America/New_York. On Sunday 14 March 2027 the clock there jumps from 02:00 to 03:00, so 02:30 does not exist. With "Start after" set to 2027-03-12T12:00:00Z and four runs, the list reads:

- Sat 2027-03-13 02:30 -05:00 = 07:30 UTC
- Sun 2027-03-14 03:00 -04:00 = 07:00 UTC (02:30 does not exist on this day)
- Mon 2027-03-15 02:30 -04:00 = 06:30 UTC
- Tue 2027-03-16 02:30 -04:00 = 06:30 UTC

Two things to see. The job still runs on Sunday, right after the jump, because that is what the cron on most Linux systems does with a job at a fixed time. And from Monday the UTC time is an hour earlier, which is why log entries seem to move twice a year.

In autumn it is the other way round: a fixed job in the repeated hour runs once, while a job with a star in the minute or hour field runs in both.

Not every scheduler is this careful. Set "When clocks change" to "Every matching clock time" for one that only compares the clock with the pattern. The same example then has no run on 14 March.

## How the dates are found

Day of month and day of week follow the rule from the original cron. If both fields are restricted, a day counts when either one matches. 0 9 1 * MON lists the 1st and all Mondays. If one of them begins with a star, both must match.

Days that a month does not have are skipped, not moved. 0 0 31 * * gives seven runs in a year.

An expression that never matches, such as 0 0 30 2 *, is reported after a search of ten years. 0 0 29 2 * is found, in the next leap year.

## Choosing the right time zone

Use the zone of the machine that runs cron, not yours. Linux prints it with timedatectl. Write it as a place, America/New_York or Asia/Kolkata, because short forms such as EST do not include summer time. Containers and most cloud hosts run in UTC.

The macros @hourly, @daily, @weekly, @monthly and @yearly work here. @reboot does not, since it has no date.`,
	features: [
		"Lists 1 to 100 coming runs with weekday, local time, UTC offset and UTC time",
		"Works in any IANA time zone, with its past and planned clock changes",
		"Follows Linux cron through skipped and repeated hours, or a plain clock match if you prefer",
		"Counts from now or from any moment you give, so you can test a future clock change",
		"Accepts names such as MON-FRI and JAN, and the @daily family",
		"Downloads the runs as CSV",
	],
	howToUse: {
		name: "How to see when a cron job runs next",
		steps: [
			{ name: "Enter the schedule", text: "Type the five fields into the first box, without the command." },
			{ name: "Set the server's zone", text: "Fill in Time zone of the server. Leave UTC if the machine runs in UTC." },
			{ name: "Choose the starting point", text: "Leave Start after this ISO time blank for now, or enter a moment such as 2027-03-12T12:00:00Z to look ahead." },
			{ name: "Calculate", text: "Set Number of runs and press Calculate next runs. Notes in brackets mark the days on which the clock changes the result." },
		],
	},
	faqs: [
		{ question: "Why did my cron job run at a different UTC time this week?", answer: "The server is in a zone with summer time. Cron keeps the local hour, so the UTC hour moves when the clocks change. Set the server to UTC if you need it fixed." },
		{ question: "Does cron run a job it missed while the machine was off?", answer: "No. Ordinary cron only looks at the present minute. Anacron, or a systemd timer with Persistent=true, catches up after a start." },
		{ question: "Will my 02:30 job run twice when the clocks go back?", answer: "Not in cronie or Debian's cron, which run a fixed-time job once. In New York the repeated hour is 01:00 to 02:00, so 02:30 is not affected there anyway." },
		{ question: "Can it read an expression with seconds?", answer: "No. Six or seven fields belong to Quartz and similar schedulers, and the tool says so instead of guessing which field is which." },
		{ question: "How do I find the next run on the server itself?", answer: "Cron has no command for that. systemctl list-timers shows it for systemd timers only." },
	],
	seoDescription: "See the next 1 to 100 runs of a cron expression in any time zone, in local time and UTC, with skipped and repeated hours handled correctly.",
};
