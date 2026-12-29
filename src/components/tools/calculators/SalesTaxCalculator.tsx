"use client";

import { useState } from "react";
import { ReceiptText } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { formatExact, formatPercent, readAmount, readNumber } from "@/lib/calculators/finance-input";
import { CURRENCIES, type CurrencyCode } from "@/lib/calculators/lumpsum";
import { addVat, removeVat } from "@/lib/calculators/vat";
import { CopyResult, CurrencyChoice, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

export default function SalesTaxCalculator() {
	const [mode, setMode] = useState("add");
	const [currency, setCurrency] = useState<CurrencyCode>("USD");
	const [price, setPrice] = useState("100");
	const [rate, setRate] = useState("8.25");
	const [paid, setPaid] = useState("108.25");
	const [tax, setTax] = useState("8.25");

	const priceIn = readAmount(price, { allowZero: true });
	const rateIn = readNumber(rate, { min: 0, max: 100, unit: "percent" });
	const paidIn = readAmount(paid, { what: "the total you paid" });
	const taxIn = readAmount(tax, { allowZero: true, what: "the tax from the receipt" });
	if (!paidIn.error && !taxIn.error && taxIn.value >= paidIn.value) taxIn.error = "The tax must be smaller than the total.";

	const money = (v: number) => formatExact(v, currency);
	const symbol = CURRENCIES[currency].symbol;
	const finding = mode === "rate";
	const ready = (finding ? [paidIn, taxIn] : [mode === "add" ? priceIn : paidIn, rateIn]).every((r) => r.error === null);

	const result = finding
		? { net: paidIn.value - taxIn.value, vat: taxIn.value, gross: paidIn.value }
		: mode === "add"
			? addVat(priceIn.value, rateIn.value)
			: removeVat(paidIn.value, rateIn.value);
	const percent = finding ? (result.net > 0 ? (result.vat / result.net) * 100 : 0) : rateIn.value;
	const headline = finding ? formatPercent(percent, 3) : money(mode === "add" ? result.gross : result.net);

	const rows = [
		{ label: "Price before tax", value: money(result.net) },
		{ label: finding ? "Sales tax" : `Sales tax at ${percent}%`, value: money(result.vat), strong: true },
		{ label: "Total", value: money(result.gross) },
	];

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="What to work out"
				value={mode}
				onValueChange={setMode}
				tabs={[
					{ value: "add", label: "Add tax" },
					{ value: "remove", label: "Take tax out" },
					{ value: "rate", label: "Find the rate" },
				]}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle
							icon={<ReceiptText className="h-4 w-4" aria-hidden="true" />}
							title={finding ? "Total and tax from a receipt" : mode === "add" ? "Price before tax" : "Total with tax included"}
						/>
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							{mode === "add" ? (
								<MoneyField label={`Price before tax (${symbol})`} value={price} onChange={setPrice} reading={priceIn} />
							) : (
								<MoneyField label={`Total paid (${symbol})`} value={paid} onChange={setPaid} reading={paidIn} />
							)}
							{finding ? (
								<MoneyField label={`Tax on the receipt (${symbol})`} value={tax} onChange={setTax} reading={taxIn} />
							) : (
								<MoneyField label="Sales tax rate (%)" value={rate} onChange={setRate} reading={rateIn} hint="State, county and city rates added together." />
							)}
							<CurrencyChoice id="sales-tax-currency" value={currency} onChange={setCurrency} className="sm:col-span-2" />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel ready={ready} label={finding ? "Tax rate" : mode === "add" ? "Total with tax" : "Price before tax"} value={headline}>
						<ResultRows rows={rows} />
						<CopyResult text={[...rows.map((r) => `${r.label}: ${r.value}`), ...(finding ? [`Rate: ${headline}`] : [])].join("\n")} />
						<SmallNote>
							{finding
								? "A receipt rounds the tax to the cent, so a small purchase gives a slightly uneven rate. Items that are not taxed make it too low."
								: "Tax is rounded to the nearest cent on the total. The tool does not look up local rates. Not tax advice."}
						</SmallNote>
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
