"use client";

import { useState } from "react";
import { Scale } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { breakEven, profitAt } from "@/lib/calculators/break-even";
import { formatExact, formatPercent, readAmount } from "@/lib/calculators/finance-input";
import { CURRENCIES, type CurrencyCode } from "@/lib/calculators/lumpsum";
import { CurrencyChoice, DataTable, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

const count = new Intl.NumberFormat("en-US");

export default function BreakEvenCalculator() {
	const [currency, setCurrency] = useState<CurrencyCode>("USD");
	const [fixed, setFixed] = useState("10,000");
	const [variable, setVariable] = useState("8");
	const [price, setPrice] = useState("20");
	const [profit, setProfit] = useState("");

	const fixedIn = readAmount(fixed, { what: "your fixed costs" });
	const variableIn = readAmount(variable, { optional: true });
	const priceIn = readAmount(price, { what: "a selling price" });
	const profitIn = readAmount(profit, { optional: true });
	if (!priceIn.error && !variableIn.error && priceIn.value <= variableIn.value) {
		priceIn.error = "Each sale loses money or earns nothing, so no volume breaks even. Raise the price or cut the variable cost.";
	}
	const ready = [fixedIn, variableIn, priceIn, profitIn].every((r) => r.error === null);
	const result = ready ? breakEven(fixedIn.value, variableIn.value, priceIn.value, profitIn.value) : null;

	const money = (v: number) => formatExact(v, currency);
	const symbol = CURRENCIES[currency].symbol;
	const volumes = result ? [...new Set([0.5, 0.75, 1, 1.25, 1.5, 2].map((k) => Math.round(result.units * k)))] : [];

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Scale className="h-4 w-4" aria-hidden="true" />} title="Costs and price" subtitle="Use the same period throughout: a month's fixed costs give a month's sales." />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<MoneyField label={`Fixed costs (${symbol})`} value={fixed} onChange={setFixed} reading={fixedIn} hint="Rent, salaries, software: paid whether you sell or not." />
							<MoneyField label={`Variable cost per unit (${symbol})`} value={variable} onChange={setVariable} reading={variableIn} hint="Materials, packing, card fees." />
							<MoneyField label={`Selling price per unit (${symbol})`} value={price} onChange={setPrice} reading={priceIn} hint="Without VAT or sales tax." />
							<MoneyField label={`Profit you want (${symbol}, optional)`} value={profit} onChange={setProfit} reading={profitIn} />
							<CurrencyChoice id="break-even-currency" value={currency} onChange={setCurrency} className="sm:col-span-2" />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel ready={result !== null} label="You break even at" value={result && `${count.format(result.units)} ${result.units === 1 ? "unit" : "units"}`} note={result ? `${money(result.revenue)} in sales` : undefined}>
						{result && (
							<ResultRows
								rows={[
									{ label: "Each unit contributes", value: money(result.contribution) },
									{ label: "Contribution margin", value: formatPercent(result.contributionPercent) },
									...(result.profitAtUnits >= 0.005 ? [{ label: "Profit at that point", value: money(result.profitAtUnits) }] : []),
									...(result.targetUnits === null || result.targetRevenue === null
										? []
										: [
												{ label: `Units for ${money(profitIn.value)} profit`, value: count.format(result.targetUnits), strong: true },
												{ label: "Sales for that profit", value: money(result.targetRevenue) },
											]),
								]}
							/>
						)}
						<SmallNote>Units are rounded up, because you cannot sell part of one.</SmallNote>
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
			{result && (
				<ToolPanel>
					<ToolSectionTitle title="Profit at different volumes" />
					<DataTable
						label="Sales and profit by units sold"
						head={["Units sold", "Sales", "Profit or loss"]}
						marked={volumes.indexOf(result.units)}
						rows={volumes.map((u) => [
							`${count.format(u)}${u === result.units ? " (break-even)" : ""}`,
							money(u * priceIn.value),
							money(profitAt(u, fixedIn.value, variableIn.value, priceIn.value)),
						])}
					/>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
