/**
 * Groups for the /date-time-tools hub. Pure data, so tests can check that every
 * id is a registry tool. The ids also form one related-tools cluster.
 */
export interface DateTimeToolGroup {
	heading: string;
	blurb: string;
	toolIds: string[];
}

export const DATE_TIME_TOOL_GROUPS: DateTimeToolGroup[] = [
	{
		heading: "Dates and days",
		blurb: "Find a date, or count the days between two.",
		toolIds: ["add-days", "date-difference-calculator", "working-days-calculator", "age-calculator", "week-number"],
	},
	{
		heading: "Hours and minutes",
		blurb: "For shifts, timesheets, recordings and recipes.",
		toolIds: ["duration-calculator", "time-calculator", "time-unit-converter"],
	},
	{
		heading: "Countdowns and timers",
		blurb: "Count down to a date, or time something now.",
		toolIds: ["countdown-timer", "timer", "stopwatch", "pomodoro-timer"],
	},
	{
		heading: "Time zones and timestamps",
		blurb: "For calls abroad, and for logs, databases and APIs.",
		toolIds: ["time-zone-converter", "world-clock", "timestamp-converter", "iso-8601-formatter", "relative-time"],
	},
];
