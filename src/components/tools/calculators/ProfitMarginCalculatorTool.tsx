"use client";

import { useState } from "react";
import { BadgePercent } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { MAX_AMOUNT, money, plain, readOr, roundTo } from "@/lib/calculators/daily-money";
import { marginFrom, priceForMargin, priceForMarkup } from "@/lib/calculators/margin";
import { CalcError, CalcResult } from "./CalcResult";

type Mode = "margin" | "price";

const TABS = [
	{ value: "margin", label: "Find the margin" },
	{ value: "price", label: "Find the price" },
];

const okMoney = (n: number | null): n is number => n !== null && n >= 0 && n <= MAX_AMOUNT;
const percent = (n: number | null) => (n === null ? "not defined" : `${plain(n)}%`);

export default function ProfitMarginCalculatorTool() {
	const [mode, setMode] = useState<Mode>("margin");
	const [cost, setCost] = useState("40");
	const [sell, setSell] = useState("100");
	const [other, setOther] = useState("");
	const [units, setUnits] = useState("");
	const [target, setTarget] = useState("50");

	const c = readOr(cost, 0);
	const s = readOr(sell, 0);
	const o = readOr(other, 0);
	const n = readOr(units, 0);
	const t = readOr(target, 0);

	let error: string | null = null;
	let result: React.ReactNode = null;
	if (!okMoney(c)) error = "Enter the cost as a number, 0 or more.";
	else if (!okMoney(o)) error = "Enter other costs as a number, or leave the box empty.";
	else if (mode === "margin") {
		if (!okMoney(s) || s === 0) error = "Enter the selling price as a number above 0. A margin is a share of the price, so it needs one.";
		else if (!okMoney(n)) error = "Enter the units sold as a number, or leave the box empty.";
		else {
			const r = marginFrom(c, s, o);
			const rows: [string, string][] = [["Gross profit", money(r.grossProfit)], ["Markup on cost", percent(r.markup)]];
			if (o > 0) rows.push(["Profit after other costs", money(r.netProfit)], ["Margin after other costs", percent(r.netMargin)]);
			if (n > 0) rows.push([`Profit on ${plain(n)} sold`, money((o > 0 ? r.netProfit : r.grossProfit) * n)]);
			result = <CalcResult label="Gross profit margin" value={percent(r.grossMargin)} detail={r.netProfit < 0 ? `You lose ${money(-r.netProfit)} on each sale at this price.` : undefined} rows={rows} />;
		}
	} else if (c + o === 0) error = "Enter a cost above 0 to work out a price.";
	else if (t === null || t < 0) error = "Enter the percentage you want as a number, 0 or more.";
	else {
		const costs = c + o;
		const byMarkup = roundTo(priceForMarkup(costs, t));
		if (t >= 100) {
			result = <CalcResult label={`Price with a ${plain(t)}% markup`} value={money(byMarkup)} rows={[["Profit", money(byMarkup - costs)], ["That is a margin of", percent(((byMarkup - costs) / byMarkup) * 100)]]} note="A margin of 100% or more is impossible while there is a cost, because the margin is a share of the price. Only the markup is shown." />;
		} else {
			const byMargin = roundTo(priceForMargin(costs, t));
			result = (
				<CalcResult
					label={`Price for a ${plain(t)}% margin`}
					value={money(byMargin)}
					rows={[
						["Profit", money(byMargin - costs)],
						["Same price as a markup of", percent(((byMargin - costs) / costs) * 100)],
						[`Price with a ${plain(t)}% markup`, money(byMarkup)],
						["Profit at that price", money(byMarkup - costs)],
					]}
					note="The two prices differ because a margin is a share of the price and a markup is a share of the cost."
				/>
			);
		}
	}

	return (
		<ToolShell>
			<ToolModeTabs tabs={TABS} value={mode} onChange={(v) => setMode(v as Mode)} ariaLabel="What to work out" />
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<BadgePercent className="h-4 w-4" aria-hidden="true" />} title="One unit" subtitle="Leave sales tax or VAT out of both the cost and the price." />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ToolField label="Cost price" inputMode="decimal" autoComplete="off" value={cost} onChange={(e) => setCost(e.target.value)} />
							{mode === "margin" ? (
								<ToolField label="Selling price" inputMode="decimal" autoComplete="off" value={sell} onChange={(e) => setSell(e.target.value)} />
							) : (
								<ToolField label="Margin or markup you want (%)" inputMode="decimal" autoComplete="off" value={target} onChange={(e) => setTarget(e.target.value)} />
							)}
							<ToolField label="Other costs per unit, optional" inputMode="decimal" autoComplete="off" placeholder="0" value={other} onChange={(e) => setOther(e.target.value)} hint="Card fees, shipping, packaging, ads." />
							{mode === "margin" && <ToolField label="Units sold, optional" inputMode="numeric" autoComplete="off" value={units} onChange={(e) => setUnits(e.target.value)} />}
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="Result" />
						{error ? <CalcError>{error}</CalcError> : result}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
