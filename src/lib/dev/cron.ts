/** Reading five-field cron expressions in plain English, and writing them into real files. */

export interface CronField {
	source: string;
	values: number[];
	/** cron treats a day field as "not restricted" when it begins with *. */
	star: boolean;
}
export interface CronSchedule {
	expression: string;
	minute: CronField;
	hour: CronField;
	dayOfMonth: CronField;
	month: CronField;
	dayOfWeek: CronField;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MACROS: Record<string, string> = {
	"@yearly": "0 0 1 1 *",
	"@annually": "0 0 1 1 *",
	"@monthly": "0 0 1 * *",
	"@weekly": "0 0 * * 0",
	"@daily": "0 0 * * *",
	"@midnight": "0 0 * * *",
	"@hourly": "0 * * * *",
};
const FIELDS = [
	{ label: "Minute", min: 0, max: 59 },
	{ label: "Hour", min: 0, max: 23 },
	{ label: "Day of month", min: 1, max: 31 },
	{ label: "Month", min: 1, max: 12, names: MONTHS },
	{ label: "Day of week", min: 0, max: 7, names: DAYS },
];

function parseField(source: string, { label, min, max, names }: (typeof FIELDS)[number]): CronField {
	const read = (token: string) => {
		const named = names?.findIndex((name) => name.slice(0, 3).toLowerCase() === token.toLowerCase()) ?? -1;
		const value = /^\d+$/.test(token) ? Number(token) : named < 0 ? Number.NaN : named + min;
		if (!(value >= min && value <= max)) {
			throw new Error(`${label}: “${token}” is not allowed. Use ${min} to ${max}${names ? ` or ${names[0].slice(0, 3)} to ${names[names.length - 1].slice(0, 3)}` : ""}.`);
		}
		return value;
	};
	const values = new Set<number>();
	for (const part of source.split(",")) {
		const match = /^(?:(\*)|([\da-z]+)(?:-([\da-z]+))?)(?:\/(\d+))?$/i.exec(part);
		if (!match) throw new Error(`${label}: cannot read “${part || "an empty item"}”.`);
		const [, star, from, to, stepText] = match;
		const step = stepText === undefined ? 1 : Number(stepText);
		if (step < 1) throw new Error(`${label}: the step after / must be 1 or more.`);
		if (from && !to && stepText !== undefined) throw new Error(`${label}: write “${from}-${max === 7 ? 6 : max}/${stepText}”. A step needs * or a range before it.`);
		const first = star ? min : read(from);
		const last = star ? (max === 7 ? 6 : max) : to === undefined ? first : read(to);
		if (last < first) throw new Error(`${label}: the range “${from}-${to}” runs backwards. Split it, for example “${from}-${max === 7 ? 6 : max},${min}-${to}”.`);
		for (let value = first; value <= last; value += step) values.add(max === 7 && value === 7 ? 0 : value);
	}
	return { source, values: [...values].sort((a, b) => a - b), star: source.startsWith("*") };
}

export function parseCron(input: string): CronSchedule {
	const trimmed = input.trim();
	if (trimmed.toLowerCase() === "@reboot") throw new Error("@reboot runs once when the cron service starts, so it has no times to describe.");
	const parts = (MACROS[trimmed.toLowerCase()] ?? trimmed).split(/\s+/);
	if (parts.length === 6) {
		throw new Error("This has six fields. Linux crontab uses five; the first or last field here is probably seconds or a year from Quartz or Spring, so remove it.");
	}
	if (parts.length !== 5) throw new Error("Enter five fields separated by spaces: minute, hour, day of month, month, day of week.");
	const [minute, hour, dayOfMonth, month, dayOfWeek] = parts.map((part, i) => parseField(part, FIELDS[i]));
	return { expression: parts.join(" "), minute, hour, dayOfMonth, month, dayOfWeek };
}

const two = (value: number) => String(value).padStart(2, "0");

function list(items: (string | number)[]): string {
	if (items.length < 2) return String(items[0] ?? "");
	return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** Consecutive values as a range: [1,2,3,4,5] is "Monday to Friday". */
function spans(values: number[], name: (value: number) => string | number): string {
	const run = values.length > 2 && values[values.length - 1] - values[0] === values.length - 1;
	return run ? `${name(values[0])} to ${name(values[values.length - 1])}` : list(values.map(name));
}

function evenStep(field: CronField, size: number): number | null {
	const step = /^\*\/(\d+)$/.exec(field.source)?.[1];
	return step && size % Number(step) === 0 ? Number(step) : null;
}

function describeTime({ minute, hour }: CronSchedule): { text: string; repeats: boolean } {
	const everyHour = hour.values.length === 24;
	const everyMinute = minute.values.length === 60;
	const step = evenStep(minute, 60);
	const contiguous = hour.values[hour.values.length - 1] - hour.values[0] === hour.values.length - 1;
	const hours = everyHour ? "" : contiguous && hour.values.length > 1
		? ` from ${two(hour.values[0])}:00 to ${two(hour.values[hour.values.length - 1])}:${two(minute.values[minute.values.length - 1])}`
		: ` in the ${hour.values.length > 1 ? "hours" : "hour"} starting ${list(hour.values.map((value) => `${two(value)}:00`))}`;
	if (everyMinute || (step && step > 1)) return { text: `${everyMinute ? "Every minute" : `Every ${step} minutes`}${hours}`, repeats: true };
	const [firstMinute] = minute.values;
	if (!everyHour) {
		if (minute.values.length === 1 && contiguous && hour.values.length > 4) {
			return { text: `Every hour from ${two(hour.values[0])}:${two(firstMinute)} to ${two(hour.values[hour.values.length - 1])}:${two(firstMinute)}`, repeats: true };
		}
		if (minute.values.length === 1 || minute.values.length * hour.values.length <= 12) {
			return { text: `At ${list(hour.values.flatMap((h) => minute.values.map((m) => `${two(h)}:${two(m)}`)))}`, repeats: false };
		}
		return { text: `At minutes ${list(minute.values)}${hours}`, repeats: true };
	}
	if (minute.values.length > 1) return { text: `Every hour, at minutes ${list(minute.values)}`, repeats: true };
	return { text: firstMinute === 0 ? "Every hour, on the hour" : `Every hour, at ${firstMinute} minute${firstMinute === 1 ? "" : "s"} past`, repeats: true };
}

export function describeCron(schedule: CronSchedule): string {
	const { dayOfMonth, month, dayOfWeek } = schedule;
	const time = describeTime(schedule);
	const allDates = dayOfMonth.values.length === 31;
	const allWeekdays = dayOfWeek.values.length === 7;
	const months = month.values.length === 12 ? "" : spans(month.values, (value) => MONTHS[value - 1]);
	const dayStep = /^\*\/(\d+)$/.exec(dayOfMonth.source)?.[1];
	const dates = (of: string) => dayStep && dayOfMonth.values.length > 3
		? `every ${dayStep} days counted from day 1 of ${of}`
		: `on day${dayOfMonth.values.length > 1 ? "s" : ""} ${spans(dayOfMonth.values, (value) => value)} of ${of}`;
	const weekend = dayOfWeek.values.length === 2 && dayOfWeek.values[0] === 0 && dayOfWeek.values[1] === 6;
	const names = weekend ? "Saturdays and Sundays" : spans(dayOfWeek.values, (value) => `${DAYS[value]}s`);
	const range = names.includes(" to ");
	const weekdays = range ? names.replace(/s( to |$)/g, "$1") : `on ${names}`;
	let text = time.text;
	if ((allDates && allWeekdays) || (!dayOfMonth.star && !dayOfWeek.star && (allDates || allWeekdays))) {
		text += `${time.repeats ? "" : " every day"}${months ? ` in ${months}` : ""}`;
	} else if (allWeekdays) text += ` ${dates(months || "the month")}`;
	else {
		if (allDates) text += range ? `, ${weekdays}` : ` ${weekdays}`;
		else if (!dayOfMonth.star && !dayOfWeek.star) text += ` ${dates("the month")}, and also ${range ? `every day from ${weekdays}` : weekdays}`;
		else text += ` ${dates("the month")}, but only ${range ? `when that is ${weekdays}` : weekdays}`;
		if (months) text += `, in ${months}`;
	}
	return `${text}.`;
}

/** Mistakes that are valid cron but rarely what people meant. */
export function cronWarnings(schedule: CronSchedule): string[] {
	const { minute, hour, dayOfMonth, month, dayOfWeek } = schedule;
	const warnings: string[] = [];
	const minuteStep = /^\*\/(\d+)$/.exec(minute.source)?.[1];
	if (minuteStep && 60 % Number(minuteStep) !== 0) {
		warnings.push(Number(minuteStep) > 59
			? `*/${minuteStep} in the minute field only runs at minute 0, once an hour. Minutes restart every hour.`
			: `*/${minuteStep} restarts every hour, so it runs at minutes ${list(minute.values)} and the last gap is ${60 - minute.values[minute.values.length - 1]} minutes, not ${minuteStep}.`);
	}
	const hourStep = /^\*\/(\d+)$/.exec(hour.source)?.[1];
	if (hourStep && 24 % Number(hourStep) !== 0) {
		warnings.push(`*/${hourStep} in the hour field restarts at midnight: it runs in hours ${list(hour.values)}.`);
	}
	if (/^\*\/\d+$/.test(dayOfMonth.source) && dayOfMonth.values.length < 31) {
		warnings.push("A step in the day-of-month field restarts on the 1st, so the gap at the end of a month is shorter.");
	}
	if (minute.values.length === 60 && hour.values.length < 24) {
		warnings.push("The minute field is *, so this runs 60 times in each chosen hour. Put a single minute there to run once.");
	}
	if (!dayOfMonth.star && !dayOfWeek.star) {
		warnings.push("Both day fields are set. cron runs when either one matches, not only when both do.");
	}
	const shortest = Math.max(...month.values.map((value) => (value === 2 ? 29 : [4, 6, 9, 11].includes(value) ? 30 : 31)));
	const possible = dayOfMonth.values.some((value) => value <= shortest);
	if (!possible && (dayOfWeek.star || dayOfWeek.values.length === 0)) warnings.push("The chosen months never have that day, so this never runs.");
	else if (month.source === "2" && dayOfMonth.source === "29") warnings.push("29 February exists only in leap years, so this runs once in four years.");
	else if (dayOfMonth.values.length <= 5 && dayOfMonth.values.some((value) => value > 28)) {
		warnings.push(`Months without day ${list(dayOfMonth.values.filter((value) => value > 28))} are skipped, so the job does not run in them.`);
	}
	return warnings;
}

/** In a crontab an unescaped % ends the command and starts its standard input. */
export function escapeCronCommand(command: string): { command: string; escaped: number } {
	let escaped = 0;
	let result = "";
	for (let i = 0; i < command.length; i++) {
		const char = command[i];
		if (char === "\\" && command[i + 1] === "%") {
			result += "\\%";
			i++;
		} else if (char === "%") {
			result += "\\%";
			escaped++;
		} else result += char;
	}
	return { command: result, escaped };
}

export type CronTarget = "user" | "system" | "github";
export type CronLogging = "mail" | "append" | "discard";

export interface CronLineOptions {
	expression: string;
	command: string;
	target: CronTarget;
	logging: CronLogging;
	logFile?: string;
	user?: string;
	singleRun?: boolean;
	/** The dates are 28-31 and the command must only go ahead on the last day of the month. */
	lastDay?: boolean;
}

const shellWord = (value: string) => (/^[\w@%+=:,./-]+$/.test(value) ? value : `'${value.replace(/'/g, `'\\''`)}'`);

export function buildCronFile({ expression, command, target, logging, logFile = "", user = "root", singleRun = false, lastDay = false }: CronLineOptions): { text: string; notes: string[] } {
	const notes: string[] = [];
	const typed = command.trim().replace(/\s*[\r\n]+\s*/g, " ");
	// Written as "not the last day, or run it", so a skipped day still counts as success.
	const job = lastDay ? `[ "$(date -d tomorrow +%d)" != 01 ] || ${/[;&|]/.test(typed) ? `{ ${typed.replace(/;\s*$/, "")}; }` : typed}` : typed;
	if (lastDay) notes.push("Cron has no word for the last day. This runs on days 28 to 31 and asks the date command whether tomorrow is the 1st. It needs GNU date, which Linux has and macOS does not.");
	if (target === "github") {
		notes.push("GitHub reads schedules in UTC unless told otherwise, and runs them no more often than every 5 minutes.");
		return {
			text: `on:\n  schedule:\n    - cron: '${expression}'\n\njobs:\n  scheduled:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: ${/^[\w./][\w ./=@-]*$/.test(job) ? job : JSON.stringify(job)}\n`,
			notes,
		};
	}
	let line = job;
	if (singleRun) {
		const slug = (/([\w-]+)(?:\.\w+)?(?:\s|$)/.exec(typed.split(/\s+/)[0].split("/").pop() ?? "")?.[1] ?? "job").toLowerCase();
		const compound = /[;&|<>]/.test(job);
		line = `flock -n /tmp/${slug}.lock ${compound ? `sh -c '${job.replace(/'/g, `'\\''`)}'` : job}`;
		notes.push("flock comes with util-linux, so it is present on most Linux systems but not on macOS or BSD.");
	}
	if (logging === "append" && logFile.trim()) line += ` >> ${shellWord(logFile.trim())} 2>&1`;
	if (logging === "discard") line += " > /dev/null 2>&1";
	const { command: safe, escaped } = escapeCronCommand(line);
	if (escaped) notes.push(`Escaped ${escaped} percent sign${escaped > 1 ? "s" : ""}: in a crontab a bare % ends the command.`);
	if (typed && !/^(?:\/|[A-Z_]+=)/.test(typed)) {
		notes.push("cron runs with a short PATH, often only /usr/bin:/bin. Use the full path to the program if it is not found.");
	}
	const middle = target === "system" ? ` ${user.trim() || "root"} ` : " ";
	return { text: `${expression}${middle}${safe}\n`, notes };
}
