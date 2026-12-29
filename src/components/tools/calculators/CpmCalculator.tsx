"use client";

import { useState } from "react";
import { Megaphone } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { clickStats, costFrom, cpmFrom, impressionsFrom } from "@/lib/calculators/cpm";
import { MAX_AMOUNT, money, plain, readOr } from "@/lib/calculators/daily-money";
import { CalcError, CalcResult } from "./CalcResult";

type Mode = "cpm" | "cost" | "impressions";

const TABS = [
	{ value: "cpm", label: "CPM" },
	{ value: "cost", label: "Cost" },
	{ value: "impressions", label: "Impressions" },
];

const above = (n: number | null): n is number => n !== null && n > 0 && n <= MAX_AMOUNT;

/** Small rates such as a 0.0042 cost per click need more than two decimals. */
const price = (n: number) => (n > 0 && n < 0.1 ? plain(n, 4) : money(n));

export default function CpmCalculator() {
	const [mode, setMode] = useState<Mode>("cpm");
	const [cost, setCost] = useState("500");
	const [impressions, setImpressions] = useState("125,000");
	const [cpm, setCpm] = useState("4");
	const [clicks, setClicks] = useState("");

	const c = readOr(cost, 0);
	const i = readOr(impressions, 0);
	const m = readOr(cpm, 0);
	const k = readOr(clicks, 0);

	let error: string | null = null;
	let result: React.ReactNode = null;
	if (mode !== "impressions" && !above(i)) error = "Enter the impressions as a number above 0.";
	else if (mode !== "cpm" && !above(m)) error = "Enter the CPM as a number above 0.";
	else if (mode !== "cost" && (c === null || c < 0 || c > MAX_AMOUNT)) error = "Enter the cost as a number, 0 or more.";
	else if (mode === "cpm" && c !== null && i !== null) {
		if (k === null || k < 0) error = "Enter the clicks as a number, or leave the box empty.";
		else if (k > i) error = "There cannot be more clicks than impressions. Check the two numbers.";
		else {
			const rows: [string, string][] = [["Cost of one impression", plain(c / i, 6)]];
			if (k > 0) {
				const s = clickStats(c, i, k);
				rows.push(["Click-through rate", `${plain(s.ctrPercent, 3)}%`], ["Cost per click", price(s.cpc ?? 0)]);
			}
			result = <CalcResult label="CPM (cost per 1,000 impressions)" value={price(cpmFrom(c, i))} rows={rows} />;
		}
	} else if (mode === "cost" && i !== null && m !== null) {
		result = <CalcResult label="Campaign cost" value={money(costFrom(m, i))} rows={[["Thousands of impressions", plain(i / 1000, 3)], ["CPM", price(m)]]} />;
	} else if (c !== null && m !== null) {
		result = <CalcResult label="Impressions you can buy" value={plain(Math.floor(impressionsFrom(c, m)), 0)} rows={[["Budget", money(c)], ["CPM", price(m)]]} />;
	}

	return (
		<ToolShell>
			<ToolModeTabs tabs={TABS} value={mode} onChange={(v) => setMode(v as Mode)} ariaLabel="What to work out" />
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Megaphone className="h-4 w-4" aria-hidden="true" />} title="Campaign" subtitle="Use one currency throughout." />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							{mode !== "cost" && <ToolField label={mode === "cpm" ? "Total cost" : "Budget"} inputMode="decimal" autoComplete="off" value={cost} onChange={(e) => setCost(e.target.value)} />}
							{mode !== "impressions" && <ToolField label="Impressions" inputMode="numeric" autoComplete="off" value={impressions} onChange={(e) => setImpressions(e.target.value)} />}
							{mode !== "cpm" && <ToolField label="CPM" inputMode="decimal" autoComplete="off" value={cpm} onChange={(e) => setCpm(e.target.value)} />}
							{mode === "cpm" && <ToolField label="Clicks, optional" inputMode="numeric" autoComplete="off" value={clicks} onChange={(e) => setClicks(e.target.value)} hint="Adds the click-through rate and cost per click." />}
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
