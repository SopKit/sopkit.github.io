import type { ManualToolContent } from "../../tool-manual-content";

// Facts checked against the cronie manual pages and source (crontab.5, cron.8,
// entry.c), the flock(1) manual and docs.github.com "Events that trigger workflows".
export const content: ManualToolContent = {
	whatItIs: `Choose how often a job should run and what it should run, and this page writes the finished crontab line: schedule, command, log file and, if you want it, a lock against overlapping runs. The sentence under the expression says in English what you have built, and Next runs shows the first four dates.

Select "Every day" and set 02:30, for example, and the line reads 30 2 * * * /usr/local/bin/backup.sh >> /var/log/backup.log 2>&1. Paste it into the editor that opens with crontab -e, save, and the job is installed.

## The five fields, left to right

- Minute, 0 to 59
- Hour, 0 to 23
- Day of month, 1 to 31
- Month, 1 to 12
- Day of week, 0 to 7, where 0 and 7 are both Sunday

A star means every value. 1-5 is a range, 1,15 a list, */10 a step. If you already have an expression, choose "Write the five fields myself" and paste it into any of the boxes; it is split over all five.

## Schedules people get wrong

Every 45 minutes cannot be written as */45. Steps restart each hour, so it runs at :00 and :45, 45 minutes apart and then 15. The lists here offer only steps that divide the hour or the day evenly, and a warning appears if you type another one.

A date together with a weekday means either, not both. 0 9 1 * MON runs on the 1st and also on every Monday. To run on the first Monday only, use 0 9 1-7 * * and test the weekday in your script.

The last day of the month has no symbol in ordinary cron. A job set for the 31st misses five months of the year. Choose "Last day of the month" and the tool writes days 28-31 with a small test in front of the command that lets it through only when tomorrow is the 1st. That test needs the date command found on Linux.

* 3 * * * runs sixty times, once for each minute from 03:00 to 03:59. You almost always want 0 3 * * *.

## Why the command works by hand but not in cron

- Cron starts with a very short PATH. Write /usr/bin/python3, not python3.
- It does not start in your project folder. Use full paths or begin with cd /srv/app &&.
- A % ends the command and turns the rest into input. The tool writes \\% for you.
- Without a log file, output goes to the local mailbox of the user, if mail is set up at all. "Add to a log file" keeps both normal output and errors.

## Three places to put it

The line for your own crontab has no user name. A file in /etc/cron.d needs one between the schedule and the command, and the tool adds it. The file name there may hold only letters, digits, - and _, so backup.cron is skipped on Debian.

GitHub Actions uses the same five fields inside a workflow file, in UTC unless you set a time zone, and not more often than every five minutes.`,
	features: [
		"Schedules by minutes, hours, day, weekday or month, or your own five fields",
		"Explains the schedule in a sentence and warns about steps, dates and stars that do something unexpected",
		"Writes a user crontab line, an /etc/cron.d line with user name, or a GitHub Actions workflow",
		"Real last-day-of-the-month jobs, including February",
		"Log file, no output or cron mail, with 2>&1 in the right place",
		"Optional flock so a slow job never runs twice at once",
		"Next four run times without leaving the page",
	],
	howToUse: {
		name: "How to create a crontab entry",
		steps: [
			{ name: "Pick the rhythm", text: "Under Repeat, choose minutes, hours, days, weekdays or once a month, then set the time. It is the time on the server's clock." },
			{ name: "Read it back", text: "Check the sentence under Cron expression and the dates under Next runs." },
			{ name: "Add the command", text: "Enter the full path in Command and choose what happens to its Output." },
			{ name: "Choose the place", text: "Set Where the job goes. For /etc/cron.d also fill in Run as user." },
			{ name: "Install it", text: "Copy the finished line, run crontab -e on the server, paste it on a line of its own and save. crontab -l shows what is installed." },
		],
	},
	faqs: [
		{ question: "How do I run a cron job every 5 minutes?", answer: "Use */5 * * * *. Choose Every few minutes and 5 minutes to get it with your command attached." },
		{ question: "How do I run a job at midnight?", answer: "0 0 * * * runs at 00:00 every day. Midnight is popular, so a time such as 00:17 is often kinder to a shared server." },
		{ question: "Can cron run a job every 30 seconds?", answer: "No, a minute is the smallest unit. Use a systemd timer, or a script that runs the task, sleeps 30 seconds and runs it again." },
		{ question: "Which time zone does cron use?", answer: "The one set on the machine. Many servers are set to UTC, so check with the date command before you choose the hour." },
		{ question: "Does this work for Quartz, Spring or AWS schedules?", answer: "No. Those have six or seven fields and extra symbols such as ? and L. This page writes the five-field form of Linux and macOS." },
		{ question: "How do I find out what an existing line does?", answer: "Choose Write the five fields myself and paste its first five parts. The sentence below explains them, and warnings point out anything unusual. crontab -l prints the lines you have installed." },
	],
	seoDescription: "Build a crontab line with schedule, command, log file and lock, for crontab -e, /etc/cron.d or GitHub Actions. Shows the next four runs.",
};
