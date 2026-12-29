import { constructPageMetadata } from "@/seo/metadata";
import type { Metadata } from "next";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { getToolById } from "@/lib/tools";
import { DATE_TIME_TOOL_GROUPS } from "@/data/date-time-tool-groups";

export const metadata: Metadata = constructPageMetadata({
	title: "Date and Time Calculators | SopKit",
	description: "Add days to a date, count working days, total hours, convert time zones and run countdowns. Pick the right date or time tool for the question you have.",
	pathname: "/date-time-tools",
});

const groups = DATE_TIME_TOOL_GROUPS.map((group) => ({
	heading: group.heading,
	blurb: group.blurb,
	tools: group.toolIds.flatMap((id) => getToolById(id) ?? []),
}));

export default function DateTimeToolsHub() {
	return (
		<HubPage
			title="Date and Time Tools"
			description="Work out deadlines, ages, shift lengths and meeting times, count down to an event, or read a timestamp from a log."
			route="/date-time-tools"
			tools={groups.flatMap((group) => group.tools)}
			groups={groups}
			badge="Date and time"
			guideTitle="Four things that change the answer"
			guidePoints={[
				"Decide whether the first day counts. From Monday to Friday is 4 days apart, but 5 days if both ends are included.",
				"Months differ in length. One month after 31 January is the last day of February, not 3 March.",
				"A day is not always 24 hours. On the days the clocks change it has 23 or 25 in places that use daylight saving time.",
				"Write a time zone with any time you send abroad, and use year-month-day so that 04/05 cannot be read as two dates.",
			]}
			faqs={[
				{ question: "Which tool gives the date 90 days from today?", answer: "Add Days to a Date. It opens with today filled in, and its table lists the dates 30, 45, 60, 90 and 180 days away." },
				{ question: "Which tool should I use for a timesheet?", answer: "Use the Duration Calculator for one shift with a start, an end and a break. Use the Time Calculator to add the shifts of a week and read the total in decimal hours." },
				{ question: "What is the difference between the countdown and the timer?", answer: "The countdown runs to a date and time and makes no sound. The timer runs for a number of minutes and rings when it reaches zero." },
				{ question: "Do these tools know public holidays?", answer: "Not by themselves, because holidays differ by country and state. The Working Days Calculator lets you take off the holidays that apply to you." },
			]}
		>
			<HubProse title="Start from the question you have">
				<HubParagraph>
					&quot;What date is it 45 days after the invoice?&quot; is a question for adding days. &quot;How many days between
					these two dates?&quot; goes the other way, and the date difference calculator answers it. If only Monday to
					Friday count, as in many notice periods and delivery promises, use the working days calculator instead.
				</HubParagraph>
				<HubParagraph>
					Hours need their own tools, because they run in sixties. Seven hours forty-five minutes is 7.75 hours, not
					7.45, and that slip is a common cause of wrong timesheets. The duration and time calculators show both forms
					side by side.
				</HubParagraph>
				<HubParagraph>
					The last group is for data rather than diaries. A log entry such as 1776254400 is a count of seconds since
					1 January 1970 in UTC. The timestamp converter turns it into a date, the ISO 8601 formatter writes that date
					the way an API expects, and the relative time tool says how long ago it was.
				</HubParagraph>
			</HubProse>
		</HubPage>
	);
}
