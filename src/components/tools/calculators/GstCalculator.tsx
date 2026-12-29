"use client";

import { useState } from "react";
import { ReceiptIndianRupee } from "lucide-react";
import AdPlacement from "@/components/ads/AdPlacement";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { formatExact, readAmount, readNumber } from "@/lib/calculators/finance-input";
import { addGst, GST_RATES, removeGst, type GstSupply } from "@/lib/calculators/gst";
import { RATES_CHECKED_ON } from "@/lib/calculators/india-rates";
import { Choice, CopyResult, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

const money = (v: number) => formatExact(v, "INR");

export default function GstCalculator() {
	const [mode, setMode] = useState("add");
	const [amount, setAmount] = useState("1,000");
	const [rate, setRate] = useState("18");
	const [supply, setSupply] = useState<GstSupply>("intra");

	const adding = mode === "add";
	const amountIn = readAmount(amount, { allowZero: true });
	const rateIn = readNumber(rate, { min: 0, max: 100, unit: "percent" });
	const ready = amountIn.error === null && rateIn.error === null;
	const result = adding ? addGst(amountIn.value, rateIn.value, supply) : removeGst(amountIn.value, rateIn.value, supply);
	const halfRate = Number((rateIn.value / 2).toFixed(4));

	const rows = [
		{ label: "Price before GST", value: money(result.base) },
		...(supply === "intra"
			? [
					{ label: `CGST at ${halfRate}%`, value: money(result.half) },
					{ label: `SGST or UTGST at ${halfRate}%`, value: money(result.half) },
				]
			: [{ label: `IGST at ${rateIn.value}%`, value: money(result.igst) }]),
		{ label: "Total GST", value: money(result.tax), strong: true },
		{ label: "Price with GST", value: money(result.total) },
	];

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="Add or remove GST"
				value={mode}
				onValueChange={setMode}
				tabs={[
					{ value: "add", label: "Add GST" },
					{ value: "remove", label: "Remove GST" },
				]}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<ReceiptIndianRupee className="h-4 w-4" aria-hidden="true" />} title={adding ? "Price without GST" : "Price that includes GST"} />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<MoneyField label={adding ? "Price before GST (₹)" : "Price with GST (₹)"} value={amount} onChange={setAmount} reading={amountIn} />
							<MoneyField label="GST rate (%)" value={rate} onChange={setRate} reading={rateIn} hint="Pick a rate below or type any other." />
							<div role="group" aria-label="GST rates" className="flex flex-wrap items-center gap-2 sm:col-span-2">
								{GST_RATES.map((r) => (
									<Button key={r.rate} type="button" variant={rate.trim() === r.rate ? "default" : "outline"} aria-pressed={rate.trim() === r.rate} onClick={() => setRate(r.rate)}>
										{r.label}
									</Button>
								))}
							</div>
							<Choice
								id="gst-supply"
								label="Buyer and seller are"
								value={supply}
								onChange={setSupply}
								options={[
									{ value: "intra", label: "In the same state (CGST + SGST)" },
									{ value: "inter", label: "In different states (IGST)" },
								]}
								className="sm:col-span-2"
							/>
						</div>
						<SmallNote>
							Rates checked on {RATES_CHECKED_ON}: 5%, 18% and 40% have applied since 22 September 2025, when the 12% and 28% slabs ended for most goods and services. Type 12 or 28 for an older invoice. The tool does not know the rate of your product.
						</SmallNote>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel ready={ready} label={adding ? "Price with GST" : "Price before GST"} value={money(adding ? result.total : result.base)}>
						<ResultRows rows={rows} />
						<CopyResult text={rows.map((r) => `${r.label}: ${r.value}`).join("\n")} />
						<SmallNote>CGST and SGST are each rounded to the paisa, so the lines add up to the total. Not tax advice.</SmallNote>
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
			<AdPlacement placement="in-content" slug="gst-calculator" category="calculators" />
		</ToolShell>
	);
}
