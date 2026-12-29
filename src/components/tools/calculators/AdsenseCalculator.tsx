"use client";

import { useState } from "react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyResult, CurrencyChoice, DataTable, MoneyField, ResultPanel, ResultRows, SmallNote } from "@/components/tools/calculators/finance-ui";
import { adIncome, pageRpm, viewsForIncome } from "@/lib/calculators/adsense";
import { formatExact, readAmount, readNumber } from "@/lib/calculators/finance-input";
import { CURRENCIES, type CurrencyCode } from "@/lib/calculators/lumpsum";

type Mode = "rpm" | "clicks";

const GOALS: Record<CurrencyCode, number[]> = {
	USD: [50, 100, 500, 1000],
	EUR: [50, 100, 500, 1000],
	GBP: [50, 100, 500, 1000],
	INR: [5000, 10000, 50000, 100000],
};

export default function AdsenseCalculator() {
	const [mode, setMode] = useState<Mode>("rpm");
	const [currency, setCurrency] = useState<CurrencyCode>("USD");
	const [views, setViews] = useState("50000");
	const [rpm, setRpm] = useState("4");
	const [ads, setAds] = useState("3");
	const [fill, setFill] = useState("90");
	const [ctr, setCtr] = useState("1");
	const [cpc, setCpc] = useState("0.20");

	const symbol = CURRENCIES[currency].symbol;
	const viewsIn = readNumber(views.replace(/,/g, ""), { min: 0, max: 1e9, whole: true });
	const rpmIn = readAmount(rpm, { allowZero: true, what: "a page RPM" });
	const adsIn = readNumber(ads, { min: 0, max: 30 });
	const fillIn = readNumber(fill, { min: 0, max: 100, unit: "percent" });
	const ctrIn = readNumber(ctr, { min: 0, max: 100, unit: "percent" });
	const cpcIn = readAmount(cpc, { allowZero: true, what: "a cost per click" });

	const readings = mode === "rpm" ? [viewsIn, rpmIn] : [viewsIn, adsIn, fillIn, ctrIn, cpcIn];
	const ready = readings.every((r) => !r.error);
	const rate = mode === "rpm" ? rpmIn.value : pageRpm({ adsPerPage: adsIn.value, fillPercent: fillIn.value, ctrPercent: ctrIn.value, cpc: cpcIn.value });
	const income = adIncome(viewsIn.value, rate);
	const money = (n: number) => formatExact(n, currency);
	const count = (n: number) => n.toLocaleString(CURRENCIES[currency].locale);

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="How to work out the income"
				value={mode}
				onChange={(v) => setMode(v as Mode)}
				tabs={[
					{ value: "rpm", label: "From page RPM" },
					{ value: "clicks", label: "From clicks" },
				]}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle
							title="Your site"
							subtitle={mode === "rpm" ? "Page RPM is in your AdSense report. It is what 1,000 page views brought in." : "For a site without ads yet. The starting figures are placeholders, not averages."}
						/>
						<div className="grid gap-4 sm:grid-cols-2">
							<MoneyField label="Page views a month" value={views} onChange={setViews} reading={viewsIn} />
							{mode === "rpm" ? (
								<MoneyField label={`Page RPM (${symbol})`} value={rpm} onChange={setRpm} reading={rpmIn} hint="Estimated earnings ÷ page views × 1,000" />
							) : (
								<>
									<MoneyField label="Ads on a page" value={ads} onChange={setAds} reading={adsIn} />
									<MoneyField label="Ad requests filled (%)" value={fill} onChange={setFill} reading={fillIn} hint="Share of ad spaces that show an ad" />
									<MoneyField label="Click rate per ad shown (%)" value={ctr} onChange={setCtr} reading={ctrIn} hint="Clicks ÷ ads shown × 100" />
									<MoneyField label={`Your income per click (${symbol})`} value={cpc} onChange={setCpc} reading={cpcIn} hint="After Google's share, as your report shows it" />
								</>
							)}
							<CurrencyChoice id="adsense-currency" value={currency} onChange={setCurrency} />
						</div>
					</ToolPanel>
					{ready && rate > 0 && (
						<ToolPanel>
							<ToolSectionTitle title="Page views you would need" subtitle={`At a page RPM of ${money(rate)}`} />
							<DataTable
								label="Page views needed for a monthly income"
								head={["Income a month", "Page views a month", "Page views a day"]}
								rows={GOALS[currency].map((goal) => {
									const needed = viewsForIncome(goal, rate) ?? 0;
									return [`${symbol}${count(goal)}`, count(needed), count(Math.ceil((needed * 12) / 365))];
								})}
							/>
						</ToolPanel>
					)}
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel ready={ready} title="Estimate" label="Income a month" value={money(income.month)} note={`From ${count(viewsIn.value)} page views`}>
						<ResultRows
							rows={[
								{ label: "A year (12 months)", value: money(income.year) },
								{ label: "A day (year ÷ 365)", value: money(income.day) },
								{ label: "Page RPM", value: money(rate) },
							]}
						/>
						<CopyResult text={`AdSense estimate\nPage views a month: ${count(viewsIn.value)}\nPage RPM: ${money(rate)}\nMonth: ${money(income.month)}\nYear: ${money(income.year)}`} />
					</ResultPanel>
					<SmallNote>
						An estimate, not a promise. Google now pays per ad shown rather than per click, and the rate moves with topic, visitor country, season and ad position. Tax is not taken off.
					</SmallNote>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
