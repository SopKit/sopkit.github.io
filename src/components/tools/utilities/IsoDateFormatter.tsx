"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarClock } from "lucide-react";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Choice, CopyButton, ErrorText } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { formatMoment, parseMoment, type FormatRow } from "@/lib/datetime/iso8601";

const ZONES = ["UTC", "Asia/Kolkata", "Europe/London", "Europe/Berlin", "America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles", "America/Sao_Paulo", "Africa/Lagos", "Asia/Dubai", "Asia/Dhaka", "Asia/Singapore", "Asia/Shanghai", "Asia/Tokyo", "Australia/Sydney", "Pacific/Auckland"];
const EXAMPLES = ["2026-04-15T17:30:00+05:30", "2026-04-15", "1776254400", "Wed, 15 Apr 2026 12:00:00 GMT"];

export default function IsoDateFormatter() {
	const [text, setText] = useState("2026-04-15T12:00:00Z");
	const [zone, setZone] = useState("UTC");
	const [own, setOwn] = useState<string | null>(null);

	useEffect(() => setOwn(Intl.DateTimeFormat().resolvedOptions().timeZone || null), []);

	const outcome = useMemo((): { rows: FormatRow[]; readAs: string } | { error: string } => {
		try {
			const { ms, readAs } = parseMoment(text, zone);
			if (ms < -62_135_596_800_000 || ms > 253_402_300_799_999) return { error: "Only years 1 to 9999 can be written in these formats." };
			return { rows: formatMoment(ms, zone), readAs };
		} catch (e) {
			return { error: (e as Error).message };
		}
	}, [text, zone]);

	const zones = own && !ZONES.includes(own) ? [own, ...ZONES] : ZONES;

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle icon={<CalendarClock className="h-4 w-4" aria-hidden="true" />} title="Date to format" />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-[2fr_1fr]">
					<ToolField label="Date, time or Unix timestamp" value={text} autoComplete="off" spellCheck={false} onChange={(e) => setText(e.target.value)} />
					<Choice id="iso-zone" label="Time zone" value={zone} onChange={setZone} options={zones.map((z) => ({ value: z, label: z === own ? `${z} (yours)` : z }))} />
				</div>
				<div className="flex flex-wrap gap-2">
					<Button type="button" size="sm" onClick={() => setText(new Date().toISOString())}>
						Use the time now
					</Button>
					{EXAMPLES.map((e) => (
						<Button key={e} type="button" variant="outline" size="sm" onClick={() => setText(e)} className="font-mono">
							{e}
						</Button>
					))}
				</div>
				{"error" in outcome ? <ErrorText>{outcome.error}</ErrorText> : <p className="text-sm text-(--color-text-secondary)">Read as {outcome.readAs}.</p>}
			</ToolPanel>
			{"rows" in outcome && (
				<ToolPanel>
					<div className="flex flex-wrap items-start justify-between gap-3">
						<ToolSectionTitle title="Formats" subtitle="All of them mean the same moment or day." />
						<CopyButton label="Copy all" text={outcome.rows.map((r) => `${r.label}: ${r.value}`).join("\n")} />
					</div>
					<ul>
						{outcome.rows.map((r) => (
							<li key={r.label} className="flex items-center justify-between gap-3 border-t border-(--color-border) py-2.5 first:border-t-0">
								<div className="min-w-0">
									<p className="text-xs text-(--color-text-secondary)">{r.label}</p>
									<p className="font-mono text-xs font-semibold sm:text-sm [overflow-wrap:anywhere]">{r.value}</p>
									<p className="text-xs text-(--color-text-secondary)">{r.note}</p>
								</div>
								<CopyButton text={r.value} what={r.label} />
							</li>
						))}
					</ul>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
