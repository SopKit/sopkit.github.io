"use client";

import { useState } from "react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyButton, SelectField } from "@/components/tools/developer/dev-ui";
import { PausedStatus } from "@/components/tools/text/TextStatGrid";
import { type Period, type Range, estimateEarnings, parseAmount, rpmFromCpm, viewsForGoal } from "@/lib/youtube/earnings";

type Mode = "rpm" | "cpm";
type Format = "long" | "shorts";
type Currency = "USD" | "INR" | "EUR" | "GBP";

/** Starting values only, inside the spread one network published for its own channels. */
const START: Record<Format, { low: string; high: string }> = { long: { low: "1", high: "5" }, shorts: { low: "0.05", high: "0.30" } };

const CURRENCIES: { value: Currency; label: string }[] = [
	{ value: "USD", label: "US dollar ($)" },
	{ value: "INR", label: "Indian rupee (₹)" },
	{ value: "EUR", label: "Euro (€)" },
	{ value: "GBP", label: "Pound (£)" },
];

const PERIODS: { value: Period; label: string }[] = [
	{ value: "month", label: "Views a month" },
	{ value: "day", label: "Views a day" },
	{ value: "once", label: "Views of one video" },
];

const views = new Intl.NumberFormat("en-US");

/** Cents only for small amounts. Both ends of a range get the same number of decimals, so `size` is the larger one. */
function money(value: number, currency: Currency, size = value): string {
	const digits = size >= 100 ? 0 : size >= 1 ? 2 : 3;
	return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", { style: "currency", currency, minimumFractionDigits: Math.min(digits, 2), maximumFractionDigits: digits }).format(value);
}

function readPrice(value: string): number | null {
	const amount = parseAmount(value.replace(/^[$₹€£]/, ""));
	return amount !== null && amount <= 1000 ? amount : null;
}

export default function YouTubeMoneyCalculatorTool() {
	const [mode, setMode] = useState<Mode>("rpm");
	const [format, setFormat] = useState<Format>("long");
	const [period, setPeriod] = useState<Period>("month");
	const [currency, setCurrency] = useState<Currency>("USD");
	const [viewText, setViewText] = useState("100,000");
	const [prices, setPrices] = useState(START);
	const [cpm, setCpm] = useState({ low: "4", high: "12" });
	const [monetised, setMonetised] = useState("50");
	const [goalText, setGoalText] = useState("500");

	const isCpm = mode === "cpm";
	const count = parseAmount(viewText);
	const viewError = count === null ? "Type a number of views, such as 100,000 or 1.5M." : count > 1e12 ? "That is more views than any channel has." : "";

	const typed = isCpm ? cpm : prices[format];
	const low = readPrice(typed.low);
	const high = readPrice(typed.high);
	const share = parseAmount(monetised);
	const priceError = low === null || high === null ? "Type both amounts as numbers from 0 to 1,000." : low > high ? "The low amount is higher than the high amount." : "";
	const shareError = isCpm && (share === null || share > 100) ? "Type a percentage from 0 to 100." : "";
	const rpm: Range | null =
		priceError || shareError || low === null || high === null ? null : isCpm ? { low: rpmFromCpm(low, share ?? 0), high: rpmFromCpm(high, share ?? 0) } : { low, high };

	const result = count !== null && !viewError && rpm ? estimateEarnings(count, period, rpm) : null;
	const rows = result
		? ([
				["This video", result.once],
				["A month", result.perMonth],
				["A year", result.perYear],
				["A day", result.perDay],
			].filter(([, range]) => range) as [string, Range][])
		: [];
	const goal = parseAmount(goalText);
	const needed = rpm && goal !== null && goal > 0 ? viewsForGoal(goal, rpm) : null;
	const range = ({ low: from, high: to }: Range) => (from === to ? money(from, currency) : `${money(from, currency, to)} to ${money(to, currency)}`);

	const setPrice = (key: "low" | "high") => (value: string) => {
		if (isCpm) setCpm((current) => ({ ...current, [key]: value }));
		else setPrices((current) => ({ ...current, [format]: { ...current[format], [key]: value } }));
	};
	const priceName = isCpm ? "playback-based CPM" : "RPM";
	const summary = [
		`YouTube earnings estimate for ${viewText} ${PERIODS.find((item) => item.value === period)?.label.toLowerCase()} (${format === "shorts" && !isCpm ? "Shorts" : "long videos"})`,
		...rows.map(([name, value]) => `${name}: ${range(value)}`),
		rpm ? `Assumed RPM: ${range(rpm)}. An estimate, not a promise.` : "",
	].join("\n");

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="How to work it out"
				value={mode}
				onChange={(value) => setMode(value as Mode)}
				tabs={[
					{ value: "rpm", label: "From RPM" },
					{ value: "cpm", label: "From CPM" },
				]}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Your numbers" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ToolField label="Views" value={viewText} inputMode="decimal" autoComplete="off" onChange={(event) => setViewText(event.target.value)} error={viewError || undefined} hint="10,000, 250k and 1.5M all work." />
							<SelectField label="These are" value={period} onChange={setPeriod} options={PERIODS} />
							{!isCpm && (
								<SelectField
									label="Kind of video"
									value={format}
									onChange={setFormat}
									options={[
										{ value: "long", label: "Long videos" },
										{ value: "shorts", label: "Shorts" },
									]}
									hint="Shorts pay far less for a view, so each has its own amounts."
								/>
							)}
							<SelectField label="Currency" value={currency} onChange={setCurrency} options={CURRENCIES} hint="Changes the sign only. Type amounts in this currency." />
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle
							title={isCpm ? "What advertisers pay" : "What you earn for 1,000 views (RPM)"}
							subtitle={isCpm ? "Playback-based CPM is in YouTube Studio under Analytics, Revenue. YouTube's share is taken off here." : "Your real RPM is in YouTube Studio under Analytics, Revenue. The amounts below are our starting guess, not figures from YouTube."}
						/>
						<div className="grid grid-cols-2 gap-4">
							<ToolField label={`Low ${priceName}`} value={typed.low} inputMode="decimal" autoComplete="off" onChange={(event) => setPrice("low")(event.target.value)} />
							<ToolField label={`High ${priceName}`} value={typed.high} inputMode="decimal" autoComplete="off" onChange={(event) => setPrice("high")(event.target.value)} />
						</div>
						{isCpm && <ToolField label="Views that show an ad, in %" value={monetised} inputMode="decimal" autoComplete="off" onChange={(event) => setMonetised(event.target.value)} error={shareError || undefined} hint="Views without an ad earn nothing from ads. Divide estimated monetised playbacks by views." />}
						{priceError && (
							<p role="alert" className="text-sm font-medium text-(--color-text-error)">
								{priceError}
							</p>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Estimated range" />
						{rows.length > 0 ? (
							<dl className="space-y-3">
								{rows.map(([name, value], index) => (
									<div key={name} className="border-t border-(--color-border) pt-3 first:border-t-0 first:pt-0">
										<dt className="text-xs text-(--color-text-secondary)">{name}</dt>
										<dd className={`font-semibold tabular-nums break-words ${index === 0 ? "text-2xl" : "text-base"}`}>{range(value)}</dd>
									</div>
								))}
							</dl>
						) : (
							<p className="text-sm">Correct the marked box to see a range.</p>
						)}
						{rpm && isCpm && <p className="text-sm">{`That CPM comes to an RPM of ${range(rpm)} after YouTube’s 45% and the views without ads.`}</p>}
						<CopyButton text={rows.length ? summary : ""} label="Copy the estimate" />
						<PausedStatus message={rows.length ? `${rows[0][0]}: ${range(rows[0][1])}` : ""} />
						<p className="text-xs leading-relaxed text-(--color-text-secondary)">
							Before tax, and only for a channel that is accepted for ad revenue: 1,000 subscribers plus 4,000 watch hours in a year or 10 million Shorts views in 90 days. Sponsors, members and sales are not part of a CPM. Real months can fall outside this range.
						</p>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Views for a goal" />
						<ToolField label="I want to earn, a month" value={goalText} inputMode="decimal" autoComplete="off" onChange={(event) => setGoalText(event.target.value)} />
						<p className="text-sm" aria-live="polite">
							{needed ? (
								<>
									<strong className="tabular-nums">
										{needed.low === needed.high ? views.format(needed.low) : `${views.format(needed.low)} to ${views.format(needed.high)}`}
									</strong>{" "}
									views a month at these amounts.
								</>
							) : (
								"Type an amount above zero, and an RPM above zero."
							)}
						</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
