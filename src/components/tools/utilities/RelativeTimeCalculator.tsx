"use client";

import { useEffect, useState } from "react";
import { History } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Choice, CopyButton, Facts } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { calendarDays, dayWord, gapBetween, gapWords, localInputValue, relativePhrase } from "@/lib/datetime/gap";

const LANGUAGES = [
	["en", "English"],
	["hi", "Hindi"],
	["es", "Spanish"],
	["fr", "French"],
	["de", "German"],
	["pt", "Portuguese"],
	["ar", "Arabic"],
	["bn", "Bengali"],
	["id", "Indonesian"],
	["ja", "Japanese"],
] as const;
type Language = (typeof LANGUAGES)[number][0];
type Style = "long" | "short" | "narrow";

const JUMPS: { label: string; move: (d: Date) => void }[] = [
	{ label: "1 hour ago", move: (d) => d.setHours(d.getHours() - 1) },
	{ label: "Yesterday", move: (d) => d.setDate(d.getDate() - 1) },
	{ label: "30 days ago", move: (d) => d.setDate(d.getDate() - 30) },
	{ label: "In 2 weeks", move: (d) => d.setDate(d.getDate() + 14) },
];

export default function RelativeTimeCalculator() {
	const [value, setValue] = useState("");
	const [against, setAgainst] = useState("");
	const [now, setNow] = useState<Date | null>(null);
	const [language, setLanguage] = useState<Language>("en");
	const [style, setStyle] = useState<Style>("long");

	useEffect(() => {
		const current = new Date();
		const example = new Date(current);
		example.setDate(example.getDate() - 3);
		setValue(localInputValue(example));
		setNow(current);
		const timer = setInterval(() => setNow(new Date()), 1000);
		const onShow = () => document.visibilityState === "visible" && setNow(new Date());
		document.addEventListener("visibilitychange", onShow);
		return () => {
			clearInterval(timer);
			document.removeEventListener("visibilitychange", onShow);
		};
	}, []);

	const date = value ? new Date(value) : null;
	const fixed = against ? new Date(against) : null;
	const base = fixed && !Number.isNaN(fixed.getTime()) ? fixed : now;
	const ready = date && !Number.isNaN(date.getTime()) && base;
	const gap = ready ? gapBetween(base, date) : null;
	const seconds = ready ? Math.floor(Math.abs(date.getTime() - base.getTime()) / 1000) : 0;
	const phrase = gap ? relativePhrase(gap, language, style) : "";
	const days = ready ? calendarDays(base, date) : 0;
	const show = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<History className="h-4 w-4" aria-hidden="true" />} title="Date to describe" />
						<ToolField label="Date and time" type="datetime-local" step="1" max="9999-12-31T23:59" value={value} onChange={(e) => setValue(e.target.value)} error={now && !date ? "Choose a full date and time." : undefined} hint="In your own time zone." />
						<div className="flex flex-wrap gap-2" role="group" aria-label="Quick dates">
							{JUMPS.map((j) => (
								<Button
									key={j.label}
									type="button"
									size="sm"
									variant="outline"
									onClick={() => {
										const d = new Date();
										j.move(d);
										setValue(localInputValue(d));
									}}
								>
									{j.label}
								</Button>
							))}
						</div>
						<ToolField label="Compare with (empty means now)" type="datetime-local" step="1" max="9999-12-31T23:59" value={against} onChange={(e) => setAgainst(e.target.value)} />
						<div className="grid grid-cols-2 gap-3">
							<Choice id="relative-language" label="Language" value={language} onChange={setLanguage} options={LANGUAGES.map(([v, label]) => ({ value: v, label }))} />
							<Choice
								id="relative-style"
								label="Length"
								value={style}
								onChange={setStyle}
								options={[
									{ value: "long", label: "Long" },
									{ value: "short", label: "Short" },
									{ value: "narrow", label: "Shortest" },
								]}
							/>
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<div className="flex items-start justify-between gap-3">
							<ToolSectionTitle title={against ? "Relative to your date" : "Relative to now"} />
							<CopyButton text={phrase} what="the phrase" />
						</div>
						{gap ? (
							<>
								<p lang={language} dir={language === "ar" ? "rtl" : undefined} className="text-3xl font-bold leading-tight [overflow-wrap:anywhere]">
									{phrase}
								</p>
								<p className="text-sm text-(--color-text-secondary)">
									Exactly {gapWords(gap)}
									{gap.sign < 0 ? " earlier" : gap.sign > 0 ? " later" : ""}
								</p>
								<Facts
									rows={[
										["On the calendar", against ? `${Math.abs(days).toLocaleString("en-US")} ${Math.abs(days) === 1 ? "day" : "days"} ${days < 0 ? "earlier" : days > 0 ? "later" : "apart"}` : dayWord(days)],
										["In weeks", show(seconds / 604_800)],
										["In days", show(seconds / 86_400)],
										["In hours", show(seconds / 3600)],
										["In minutes", show(Math.floor(seconds / 60))],
										["In seconds", show(seconds)],
									]}
								/>
							</>
						) : (
							<p className="text-sm">{now ? "Choose a date and time to see how long ago it was." : "Loading"}</p>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
