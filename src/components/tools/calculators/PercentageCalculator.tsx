"use client";

import { useState } from "react";
import { Percent } from "lucide-react";
import { ToolField, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { MAX_AMOUNT, parseNumber } from "@/lib/calculators/daily-money";
import { adjustBy, changeBetween, formatNumber, percentOf, shareOf } from "@/lib/calculators/percentage";
import { CopyResult, ResultPanel, ResultRows, type ResultRow } from "./finance-ui";

type Mode = "of" | "share" | "change" | "adjust";

const MODES: Record<Mode, { tab: string; title: string; first: string; second: string; start: [string, string] }> = {
	of: { tab: "X% of a number", title: "What is X% of a number?", first: "Percentage (%)", second: "Number", start: ["18", "2,500"] },
	share: { tab: "What percent?", title: "One number as a percentage of another", first: "Part", second: "Whole", start: ["412", "500"] },
	change: { tab: "Increase or decrease", title: "Percentage change between two numbers", first: "Old value", second: "New value", start: ["40,000", "46,000"] },
	adjust: { tab: "Add or take off %", title: "Raise, cut or undo a percentage", first: "Number", second: "Percentage (%)", start: ["850", "15"] },
};

/** NaN for an empty box, null for text that is not a usable number. */
function read(text: string): number | null {
	const value = parseNumber(text);
	return value !== null && Math.abs(value) > MAX_AMOUNT ? null : value;
}

export default function PercentageCalculator() {
	const [mode, setMode] = useState<Mode>("of");
	const [values, setValues] = useState(() => Object.fromEntries(Object.entries(MODES).map(([k, m]) => [k, m.start])) as Record<Mode, [string, string]>);
	const { title, first, second } = MODES[mode];
	const [a, b] = values[mode].map(read);

	const message = (n: number | null) => (n === null ? "Use digits only, such as 1250 or 1,250.50, up to one trillion." : Number.isNaN(n) ? "Enter a number." : null);
	let firstError = message(a);
	let secondError = message(b);
	if (mode === "share" && b === 0) secondError = "The whole cannot be zero, because nothing can be a share of zero.";
	if (mode === "change" && a === 0) firstError = "A change from zero has no percentage. Give the plain difference instead.";
	if (mode === "adjust" && b !== null && b < 0) secondError = "Enter the percentage without a minus sign. Both directions are shown.";

	const ready = firstError === null && secondError === null;
	let headline = "";
	let label = "";
	let rows: ResultRow[] = [];
	if (ready && a !== null && b !== null) {
		const [fa, fb] = [formatNumber(a), formatNumber(b)];
		if (mode === "of") {
			headline = formatNumber(percentOf(a, b));
			label = `${fa}% of ${fb}`;
			rows = [{ label: "Working", value: `${fb} × ${fa} ÷ 100` }];
		} else if (mode === "share") {
			headline = `${formatNumber(shareOf(a, b))}%`;
			label = `${fa} out of ${fb}`;
			rows = [{ label: "Working", value: `${fa} ÷ ${fb} × 100` }];
		} else if (mode === "change") {
			const change = changeBetween(a, b);
			headline = `${formatNumber(Math.abs(change))}%${change > 0 ? " increase" : change < 0 ? " decrease" : ", no change"}`;
			label = `From ${fa} to ${fb}`;
			rows = [{ label: "Difference", value: formatNumber(b - a) }];
			if (b !== 0 && change !== 0) rows.push({ label: `To go back to ${fa}`, value: `${formatNumber(Math.abs(changeBetween(b, a)))}% ${changeBetween(b, a) > 0 ? "increase" : "decrease"}` });
		} else {
			const r = adjustBy(a, b);
			headline = `${formatNumber(r.increased)} or ${formatNumber(r.decreased)}`;
			label = `${fa} with ${fb}% added, or taken off`;
			rows = [
				{ label: `${fa} is after ${fb}% was added: before`, value: formatNumber(r.beforeIncrease) },
				{ label: `${fa} is after ${fb}% off: before`, value: r.beforeDecrease === null ? "Not possible" : formatNumber(r.beforeDecrease) },
			];
		}
	}

	const update = (index: 0 | 1, text: string) => setValues((v) => ({ ...v, [mode]: index === 0 ? [text, v[mode][1]] : [v[mode][0], text] }));

	return (
		<ToolShell>
			<ToolModeTabs ariaLabel="Percentage question" value={mode} onValueChange={(v) => setMode(v as Mode)} tabs={(Object.keys(MODES) as Mode[]).map((value) => ({ value, label: MODES[value].tab }))} />
			<ToolPanel>
				<ToolSectionTitle icon={<Percent className="h-4 w-4" aria-hidden="true" />} title={title} />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<ToolField label={first} inputMode="decimal" autoComplete="off" value={values[mode][0]} onChange={(e) => update(0, e.target.value)} error={firstError} />
					<ToolField label={second} inputMode="decimal" autoComplete="off" value={values[mode][1]} onChange={(e) => update(1, e.target.value)} error={secondError} />
				</div>
			</ToolPanel>
			<ResultPanel ready={ready} label={label} value={headline}>
				<ResultRows rows={rows} />
				<CopyResult text={`${label}: ${headline}`} />
			</ResultPanel>
		</ToolShell>
	);
}
