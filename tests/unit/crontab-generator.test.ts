import { describe, expect, it } from "bun:test";
import { buildCronFile, cronWarnings, describeCron, escapeCronCommand, parseCron } from "@/lib/dev/cron";
import { cronSchedules } from "@/lib/engines/cron-schedules.js";

const read = (expression: string) => describeCron(parseCron(expression));

describe("cron expressions in words", () => {
	it("describes common schedules", () => {
		expect(read("* * * * *")).toBe("Every minute.");
		expect(read("*/15 9-17 * * MON-FRI")).toBe("Every 15 minutes from 09:00 to 17:45, Monday to Friday.");
		expect(read("0 9,17 * * 1,4")).toBe("At 09:00 and 17:00 on Mondays and Thursdays.");
		expect(read("0 0 1 1,4,7,10 *")).toBe("At 00:00 on day 1 of January, April, July and October.");
		expect(read("@weekly")).toBe("At 00:00 on Sundays.");
	});
	it("reads the crontab(5) example with both day fields as either-or", () => {
		// crontab(5): "30 4 1,15 * 5" runs at 4:30 am on the 1st and 15th of each month, plus every Friday.
		expect(read("30 4 1,15 * 5")).toBe("At 04:30 on days 1 and 15 of the month, and also on Fridays.");
		expect(cronWarnings(parseCron("30 4 1,15 * 5"))[0]).toContain("either one matches");
	});
	it("warns about steps that do not divide the hour and dates that never come", () => {
		expect(cronWarnings(parseCron("*/40 * * * *"))[0]).toContain("last gap is 20 minutes");
		expect(cronWarnings(parseCron("0 0 31 4 *"))[0]).toContain("never runs");
		expect(cronWarnings(parseCron("* 3 * * *"))[0]).toContain("60 times");
		expect(cronWarnings(parseCron("0 3 * * *"))).toEqual([]);
	});
	it("rejects what cron rejects", () => {
		expect(() => parseCron("0 0 * * 5-1")).toThrow("backwards");
		expect(() => parseCron("60 * * * *")).toThrow("Use 0 to 59");
		expect(() => parseCron("0 0 0 * * *")).toThrow("six fields");
	});
});

describe("crontab lines", () => {
	it("escapes percent signs once", () => {
		expect(escapeCronCommand("date +%F")).toEqual({ command: "date +\\%F", escaped: 1 });
		expect(escapeCronCommand("date +\\%F")).toEqual({ command: "date +\\%F", escaped: 0 });
	});
	it("adds the user only for /etc/cron.d and the log redirect in the right order", () => {
		const job = { expression: "0 2 * * *", command: "/opt/backup.sh", logging: "append" as const, logFile: "/var/log/backup.log", user: "deploy" };
		expect(buildCronFile({ ...job, target: "user" }).text).toBe("0 2 * * * /opt/backup.sh >> /var/log/backup.log 2>&1\n");
		expect(buildCronFile({ ...job, target: "system" }).text).toBe("0 2 * * * deploy /opt/backup.sh >> /var/log/backup.log 2>&1\n");
	});
	it("guards the last day of the month and groups a compound command", () => {
		const job = { expression: "0 23 28-31 * *", command: "cd /srv && ./x.sh", target: "user" as const, logging: "mail" as const, lastDay: true };
		expect(buildCronFile(job).text).toBe('0 23 28-31 * * [ "$(date -d tomorrow +\\%d)" != 01 ] || { cd /srv && ./x.sh; }\n');
	});
});

describe("next runs", () => {
	const calculator = (cronSchedules as Record<string, { run: (values: Record<string, unknown>) => Promise<{ blob: Blob }[]> }>)["cron-next-run-calculator"];
	const next = async (input: string, origin: string, zone: string, count: number, rule?: string) => {
		const [file] = await calculator.run({ input, origin, zone, count, rule });
		return (await file.blob.text()).trim().split("\r\n").slice(1).map((line) => line.split(",")[0].slice(0, 16));
	};
	it("runs on the 13th or on a Friday when both are set", async () => {
		// February 2026 starts on a Sunday, so its Fridays are 6, 13, 20 and 27.
		expect(await next("0 0 13 * FRI", "2026-02-01T00:00:00Z", "UTC", 5)).toEqual(["2026-02-06T00:00", "2026-02-13T00:00", "2026-02-20T00:00", "2026-02-27T00:00", "2026-03-06T00:00"]);
	});
	it("moves a fixed job out of the skipped hour, as cronie does", async () => {
		// New York clocks go from 02:00 EST to 03:00 EDT at 07:00 UTC on 8 March 2026.
		expect(await next("30 2 * * *", "2026-03-07T12:00:00Z", "America/New_York", 2)).toEqual(["2026-03-08T07:00", "2026-03-09T06:30"]);
		expect(await next("30 2 * * *", "2026-03-07T12:00:00Z", "America/New_York", 1, "Every matching clock time")).toEqual(["2026-03-09T06:30"]);
	});
	it("runs a fixed job once and an hourly job twice in the repeated hour", async () => {
		// Clocks go back at 06:00 UTC on 1 November 2026: 01:30 happens at 05:30 and 06:30 UTC.
		expect(await next("30 1 * * *", "2026-10-31T12:00:00Z", "America/New_York", 2)).toEqual(["2026-11-01T05:30", "2026-11-02T06:30"]);
		expect(await next("30 * * * *", "2026-11-01T05:00:00Z", "America/New_York", 2)).toEqual(["2026-11-01T05:30", "2026-11-01T06:30"]);
	});
	it("finds leap days", async () => {
		expect(await next("0 0 29 2 *", "2026-01-01T00:00:00Z", "UTC", 2)).toEqual(["2028-02-29T00:00", "2032-02-29T00:00"]);
	});
});
