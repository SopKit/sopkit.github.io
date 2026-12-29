"use client";

import { useState } from "react";
import { Tag } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { MAX_AMOUNT, money, plain, readOr } from "@/lib/calculators/daily-money";
import { originalPrice, percentOff, salePrice } from "@/lib/calculators/discount";
import { CalcError, CalcResult } from "./CalcResult";

type Mode = "sale" | "percent" | "original";

const TABS = [
	{ value: "sale", label: "Sale price" },
	{ value: "percent", label: "Percent off" },
	{ value: "original", label: "Original price" },
];

const okPrice = (n: number | null): n is number => n !== null && n > 0 && n <= MAX_AMOUNT;
const okPercent = (n: number | null): n is number => n !== null && n >= 0 && n <= 100;

export default function DiscountCalculator() {
	const [mode, setMode] = useState<Mode>("sale");
	const [price, setPrice] = useState("80");
	const [sale, setSale] = useState("60");
	const [off, setOff] = useState("25");
	const [extra, setExtra] = useState("");
	const [tax, setTax] = useState("");

	const p = readOr(price, 0);
	const s = readOr(sale, 0);
	const d = readOr(off, 0);
	const e = readOr(extra, 0);
	const t = readOr(tax, 0);

	let error: string | null = null;
	let result: React.ReactNode = null;

	if (mode === "sale") {
		if (!okPrice(p)) error = "Enter the original price as a number above 0.";
		else if (!okPercent(d)) error = "Enter a discount from 0 to 100%.";
		else if (!okPercent(e)) error = "Enter an extra discount from 0 to 100%, or leave it empty.";
		else if (!okPercent(t)) error = "Enter a sales tax from 0 to 100%, or leave it empty.";
		else {
			const r = salePrice(p, d, e, t);
			const rows: [string, string][] = [["Original price", money(p)], ["You save", money(r.saved)]];
			if (e > 0) rows.push(["Both discounts together", `${plain(r.combinedPercent)}% off`]);
			if (t > 0) rows.push(["Price before tax", money(r.afterDiscount)], [`Sales tax at ${plain(t, 3)}%`, money(r.tax)]);
			result = (
				<CalcResult
					label="You pay"
					value={money(r.total)}
					rows={rows}
					note={e > 0 ? "The extra discount comes off the already reduced price, which is how a code on top of a sale works." : undefined}
				/>
			);
		}
	} else if (mode === "percent") {
		if (!okPrice(p)) error = "Enter the original price as a number above 0.";
		else if (s === null || s < 0 || s > MAX_AMOUNT) error = "Enter the sale price as a number, 0 or more.";
		else {
			const change = percentOff(p, s);
			result =
				change < 0 ? (
					<CalcResult label="No discount" value={`${plain(-change)}% more`} detail={`The second price is ${money(s - p)} higher than the first.`} />
				) : (
					<CalcResult label="Discount" value={`${plain(change)}% off`} rows={[["You save", money(p - s)], ["Original price", money(p)], ["Sale price", money(s)]]} />
				);
		}
	} else if (!okPrice(s)) error = "Enter the sale price as a number above 0.";
	else if (d === null || d < 0 || d >= 100) error = "Enter a discount from 0 to just under 100%.";
	else {
		const before = originalPrice(s, d);
		result = <CalcResult label="Original price" value={money(before)} rows={[["Sale price", money(s)], [`Taken off (${plain(d)}%)`, money(before - s)]]} />;
	}

	return (
		<ToolShell>
			<ToolModeTabs tabs={TABS} value={mode} onChange={(v) => setMode(v as Mode)} ariaLabel="What to work out" />
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Tag className="h-4 w-4" aria-hidden="true" />} title="Price and discount" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							{mode !== "original" && <ToolField label="Original price" inputMode="decimal" autoComplete="off" value={price} onChange={(ev) => setPrice(ev.target.value)} />}
							{mode !== "sale" && <ToolField label="Sale price" inputMode="decimal" autoComplete="off" value={sale} onChange={(ev) => setSale(ev.target.value)} />}
							{mode !== "percent" && <ToolField label="Discount (%)" inputMode="decimal" autoComplete="off" value={off} onChange={(ev) => setOff(ev.target.value)} />}
							{mode === "sale" && (
								<>
									<ToolField label="Extra discount (%), optional" inputMode="decimal" autoComplete="off" placeholder="0" value={extra} onChange={(ev) => setExtra(ev.target.value)} hint="A coupon or member code used on top of the sale." />
									<ToolField label="Sales tax (%), optional" inputMode="decimal" autoComplete="off" placeholder="0" value={tax} onChange={(ev) => setTax(ev.target.value)} hint="Leave empty where shelf prices already include tax." />
								</>
							)}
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
