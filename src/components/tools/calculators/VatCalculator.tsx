"use client";

import { useState } from "react";
import { ReceiptText } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { formatExact, readAmount, readNumber } from "@/lib/calculators/finance-input";
import { CURRENCIES, type CurrencyCode } from "@/lib/calculators/lumpsum";
import { addVat, removeVat } from "@/lib/calculators/vat";
import { CopyResult, CurrencyChoice, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

const UK_RATES = [
	{ rate: "20", label: "20% standard" },
	{ rate: "5", label: "5% reduced" },
];

export default function VatCalculator() {
	const [mode, setMode] = useState("add");
	const [currency, setCurrency] = useState<CurrencyCode>("GBP");
	const [amount, setAmount] = useState("100");
	const [rate, setRate] = useState("20");

	const adding = mode === "add";
	const amountIn = readAmount(amount, { allowZero: true });
	const rateIn = readNumber(rate, { min: 0, max: 100, unit: "percent" });
	const ready = amountIn.error === null && rateIn.error === null;
	const result = adding ? addVat(amountIn.value, rateIn.value) : removeVat(amountIn.value, rateIn.value);
	const money = (v: number) => formatExact(v, currency);
	const symbol = CURRENCIES[currency].symbol;

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="Add or remove VAT"
				value={mode}
				onValueChange={setMode}
				tabs={[
					{ value: "add", label: "Add VAT" },
					{ value: "remove", label: "Remove VAT" },
				]}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<ReceiptText className="h-4 w-4" aria-hidden="true" />} title={adding ? "Price without VAT" : "Price with VAT"} />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<MoneyField label={adding ? `Net price (${symbol})` : `Gross price (${symbol})`} value={amount} onChange={setAmount} reading={amountIn} />
							<MoneyField label="VAT rate (%)" value={rate} onChange={setRate} reading={rateIn} hint="Type any rate." />
							<div role="group" aria-label="UK VAT rates" className="flex flex-wrap items-center gap-2 sm:col-span-2">
								<span className="text-sm text-(--color-text-secondary)">UK rates:</span>
								{UK_RATES.map((r) => (
									<Button key={r.rate} type="button" variant={rate === r.rate ? "default" : "outline"} aria-pressed={rate === r.rate} onClick={() => setRate(r.rate)}>
										{r.label}
									</Button>
								))}
							</div>
							<CurrencyChoice id="vat-currency" value={currency} onChange={setCurrency} className="sm:col-span-2" />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel ready={ready} label={adding ? "Price with VAT" : "Price without VAT"} value={money(adding ? result.gross : result.net)}>
						<ResultRows
							rows={[
								{ label: "Net", value: money(result.net) },
								{ label: `VAT at ${rateIn.value}%`, value: money(result.vat), strong: true },
								{ label: "Gross", value: money(result.gross) },
							]}
						/>
						<CopyResult text={`Net: ${money(result.net)}\nVAT at ${rateIn.value}%: ${money(result.vat)}\nGross: ${money(result.gross)}`} />
						<SmallNote>Rounded to the nearest penny or cent on the total.</SmallNote>
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
