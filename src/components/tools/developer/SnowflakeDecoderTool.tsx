"use client";

import { useEffect, useMemo, useState } from "react";
import { type Fact, FactList } from "@/components/tools/built-ins/FactList";
import { CopyButton, ErrorNote, NoteList, ResultHeader, SelectField } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolModeTabs, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { decodeSnowflake, EPOCHS, findSnowflake, smallestId, type SnowflakeKind } from "@/lib/dev/snowflake";

const KINDS: { value: SnowflakeKind; label: string }[] = [
	{ value: "discord", label: "Discord (counts from 1 January 2015)" },
	{ value: "x", label: "X, formerly Twitter (from 4 November 2010)" },
	{ value: "custom", label: "Another service, with its own start" },
];

const PARTS: Record<SnowflakeKind, [string, string]> = {
	discord: ["Worker", "Process"],
	x: ["Data center", "Worker"],
	custom: ["First 5 machine bits", "Last 5 machine bits"],
};

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

function ago(time: number, now: number): string {
	const days = Math.round((now - time) / 86_400_000);
	const format = new Intl.RelativeTimeFormat("en", { numeric: "always" });
	if (Math.abs(days) >= 730) return format.format(-Math.trunc(days / 365.25), "year");
	if (Math.abs(days) >= 60) return format.format(-Math.trunc(days / 30.44), "month");
	return format.format(-days, "day");
}

export default function SnowflakeDecoderTool() {
	const [mode, setMode] = useState("decode");
	const [input, setInput] = useState("175928847299117063");
	const [kind, setKind] = useState<SnowflakeKind>("discord");
	const [start, setStart] = useState("0");
	const [date, setDate] = useState("2026-01-01T00:00");
	// The static page is built in another time zone, so everything local waits for the browser.
	const [now, setNow] = useState(0);
	useEffect(() => setNow(Date.now()), []);

	const change = (text: string) => {
		setInput(text);
		const found = findSnowflake(text);
		if (found.kind) setKind(found.kind);
	};
	const epoch = kind === "custom" ? Number(start) : EPOCHS[kind];
	const id = findSnowflake(input).id;
	const startError = kind === "custom" && !/^\d{1,14}$/.test(start.trim()) ? "Enter the start as Unix time in milliseconds, for example 1420070400000." : "";

	const read = useMemo(() => {
		if (startError) return { result: null, error: "" };
		try {
			return { result: decodeSnowflake(id, epoch), error: "" };
		} catch (error) {
			return { result: null, error: messageOf(error) };
		}
	}, [id, epoch, startError]);
	const built = useMemo(() => {
		if (startError || !now) return { id: "", error: "" };
		try {
			return { id: smallestId(new Date(date).getTime(), epoch), error: "" };
		} catch (error) {
			return { id: "", error: messageOf(error) };
		}
	}, [date, epoch, startError, now]);

	const facts: Fact[] = [];
	if (read.result) {
		const moment = new Date(read.result.time);
		facts.push({ label: "In UTC", value: moment.toISOString() });
		facts.push({ label: "Unix time", value: `${read.result.time} ms` });
		if (kind === "discord") facts.push({ label: "Discord time code", value: `<t:${Math.floor(read.result.time / 1000)}:F>`, hint: "In a Discord message this shows the moment in the time zone of each reader" });
		facts.push({ label: PARTS[kind][0], value: String(read.result.high) }, { label: PARTS[kind][1], value: String(read.result.low) }, { label: "Counter", value: String(read.result.sequence), hint: kind === "discord" ? "Goes up by one for each ID that this process makes" : "Keeps IDs of the same millisecond apart" });
	}
	const local = read.result && now ? new Intl.DateTimeFormat(undefined, { dateStyle: "long", timeStyle: "medium" }).format(read.result.time) : "";

	return (
		<ToolShell>
			<ToolPanel>
				<ToolModeTabs ariaLabel="Direction" value={mode} onChange={setMode} tabs={[{ value: "decode", label: "ID to date" }, { value: "encode", label: "Date to ID" }]} />
				{mode === "decode" ? (
					<ToolField label="Snowflake ID or link" fieldId="snowflake-id" hint="A Discord or X link works too. In Discord, switch on Developer Mode, right-click a message or a person and choose Copy Message ID or Copy User ID." value={input} onChange={(event) => change(event.target.value)} inputMode="text" autoComplete="off" spellCheck={false} placeholder="175928847299117063" className="font-mono" />
				) : (
					<ToolField label="Date and time, in your time zone" fieldId="snowflake-date" type="datetime-local" step={1} value={date} onChange={(event) => setDate(event.target.value)} />
				)}
				<SelectField label="Service" value={kind} onChange={setKind} options={KINDS} />
				{kind === "custom" && <ToolField label="Start of the counting" fieldId="snowflake-start" hint="Unix time in milliseconds, from the documentation of the service" error={startError || undefined} value={start} onChange={(event) => setStart(event.target.value)} inputMode="numeric" autoComplete="off" />}
			</ToolPanel>
			{mode === "decode" ? (
				<ToolPanel>
					<ResultHeader title="Created">
						<CopyButton text={read.result ? new Date(read.result.time).toISOString() : ""} label="Copy date (UTC)" />
					</ResultHeader>
					{read.error && <ErrorNote>{read.error}</ErrorNote>}
					{read.result && (
						<>
							<div role="status">
								<p className="min-h-8 text-2xl font-semibold text-(--color-text-primary)">{local}</p>
								<p className="mt-1 min-h-5 text-sm text-(--color-text-secondary)">{local && `your time (${Intl.DateTimeFormat().resolvedOptions().timeZone}), ${ago(read.result.time, now)}`}</p>
							</div>
							<FactList facts={facts} mono />
							<NoteList notes={read.result.notes} />
						</>
					)}
				</ToolPanel>
			) : (
				<ToolPanel>
					<ResultHeader title="Smallest ID of this moment">
						<CopyButton text={built.id} label="Copy ID" variant="default" />
					</ResultHeader>
					{built.error ? <ErrorNote>{built.error}</ErrorNote> : <p role="status" className="min-h-8 font-mono text-2xl font-semibold break-all text-(--color-text-primary)">{built.id}</p>}
					<p className="text-sm text-(--color-text-secondary)">Use it as the border in an API call, for example after= in Discord or since_id= in X, to get everything from this moment on. It is not the ID of an existing message.</p>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
