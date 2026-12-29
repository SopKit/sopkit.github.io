"use client";

import { useState } from "react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyResult, CurrencyChoice, MoneyField, ResultPanel, ResultRows, SmallNote } from "@/components/tools/calculators/finance-ui";
import { SwitchRow } from "@/components/tools/shared/small-tool-kit";
import { STARTING_ITEMS, websiteCost } from "@/lib/business/website-cost";
import { formatPercent, readAmount, readNumber } from "@/lib/calculators/finance-input";
import { CURRENCIES, formatMoney, type CurrencyCode } from "@/lib/calculators/lumpsum";

const oneDecimal = (n: number) => String(Math.round(n * 10) / 10);
const HOURS = { min: 0, max: 2000 };

export default function WebsiteCostCalculator() {
	const [currency, setCurrency] = useState<CurrencyCode>("USD");
	const [rate, setRate] = useState("40");
	const [pages, setPages] = useState("5");
	const [perPage, setPerPage] = useState("3");
	const [items, setItems] = useState(() => STARTING_ITEMS.map(({ id, hours, on }) => ({ id, hours: String(hours), on })));
	const [reserve, setReserve] = useState("20");
	const [fees, setFees] = useState("150");
	const [upkeep, setUpkeep] = useState("1");

	const setItem = (id: string, patch: { hours?: string; on?: boolean }) => setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));

	const rateIn = readAmount(rate, { what: "an hourly rate" });
	const pagesIn = readNumber(pages, { min: 0, max: 1000, whole: true });
	const perPageIn = readNumber(perPage, HOURS);
	const itemsIn = items.map((i) => ({ ...i, reading: i.on ? readNumber(i.hours, HOURS) : { value: 0, error: null } }));
	const reserveIn = readNumber(reserve, { min: 0, max: 200, optional: true, unit: "percent" });
	const feesIn = readAmount(fees, { optional: true });
	const upkeepIn = readNumber(upkeep, { min: 0, max: 200, optional: true });

	const ready = [rateIn, pagesIn, perPageIn, reserveIn, feesIn, upkeepIn, ...itemsIn.map((i) => i.reading)].every((r) => !r.error);
	const cost = websiteCost({
		pages: pagesIn.value,
		hoursPerPage: perPageIn.value,
		items: itemsIn.map((i) => ({ hours: i.reading.value, on: i.on })),
		rate: rateIn.value,
		reservePercent: reserveIn.value,
		yearlyFees: feesIn.value,
		upkeepHours: upkeepIn.value,
	});
	const symbol = CURRENCIES[currency].symbol;
	const money = (n: number) => formatMoney(n, currency);
	const range = cost.low === cost.high ? money(cost.low) : `${money(cost.low)} to ${money(cost.high)}`;

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Rate and pages" subtitle="Every figure here is a starting guess. Put in the rate you were quoted, or your own." />
						<div className="grid gap-4 sm:grid-cols-2">
							<MoneyField label={`Hourly rate (${symbol})`} value={rate} onChange={setRate} reading={rateIn} />
							<CurrencyChoice id="website-cost-currency" value={currency} onChange={setCurrency} />
							<MoneyField label="Number of pages" value={pages} onChange={setPages} reading={pagesIn} />
							<MoneyField label="Hours for each page" value={perPage} onChange={setPerPage} reading={perPageIn} hint="Building and testing one page" />
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Work besides the pages" subtitle="Switch on what the site needs and correct the hours." />
						<div className="space-y-4">
							{STARTING_ITEMS.map((item, i) => (
								<div key={item.id} className="space-y-3 border-t border-(--color-border) pt-4 first:border-t-0 first:pt-0">
									<SwitchRow id={`cost-${item.id}`} label={item.label} hint={item.hint} checked={itemsIn[i].on} onChange={(on) => setItem(item.id, { on })} />
									{itemsIn[i].on && (
										<ToolField className="max-w-40" label="Hours" aria-label={`Hours for ${item.label.toLowerCase()}`} inputMode="decimal" autoComplete="off" value={itemsIn[i].hours} onChange={(e) => setItem(item.id, { hours: e.target.value })} error={itemsIn[i].reading.error} />
									)}
								</div>
							))}
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Reserve and yearly costs" />
						<div className="grid gap-4 sm:grid-cols-2">
							<MoneyField label="Reserve (%)" value={reserve} onChange={setReserve} reading={reserveIn} hint="For fixes and changes of mind" />
							<MoneyField label={`Hosting, domain, licences a year (${symbol})`} value={fees} onChange={setFees} reading={feesIn} />
							<MoneyField label="Upkeep, hours a month" value={upkeep} onChange={setUpkeep} reading={upkeepIn} hint="Updates, backups, small edits" />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel ready={ready} title="Estimate" label="Cost to build" value={range} note={`${oneDecimal(cost.hours - cost.reserveHours)} hours, or ${oneDecimal(cost.hours)} with ${formatPercent(reserveIn.value)} in reserve`}>
						<ResultRows
							rows={[
								{ label: "Pages", value: `${oneDecimal(cost.pageHours)} h, ${money(cost.pageHours * rateIn.value)}` },
								{ label: "Other work", value: `${oneDecimal(cost.itemHours)} h, ${money(cost.itemHours * rateIn.value)}` },
								{ label: "Reserve", value: `${oneDecimal(cost.reserveHours)} h, ${money(cost.reserveHours * rateIn.value)}` },
								{ label: "Every year after launch", value: money(cost.yearly) },
								{ label: "First year in all", value: money(cost.firstYear), strong: true },
							]}
						/>
						<CopyResult text={`Website estimate\nBuild: ${range} (${oneDecimal(cost.hours)} hours at ${money(rateIn.value)})\nYearly: ${money(cost.yearly)}\nFirst year: ${money(cost.firstYear)}`} />
					</ResultPanel>
					<SmallNote>
						A budget to compare quotes with, not a market price. Taxes are not included. Want it built for you? <a href="/services/" className="underline underline-offset-2">Ask for a quote</a>.
					</SmallNote>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
