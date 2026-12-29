"use client";

import * as React from "react";
import { DS, ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { readNumber } from "@/lib/business/money";
import { calculateFd, fdDays, type FdPayout } from "@/lib/calculators/fixed-deposit";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

const PAYOUTS = [
	{ value: "maturity", label: "At maturity" },
	{ value: "quarterly", label: "Every quarter" },
	{ value: "monthly", label: "Every month" },
];

/** Yearly interest from one bank above which it deducts tax (section 393, Income-tax Act, 2025). */
const TDS_LIMIT = { regular: 50000, senior: 100000 };

export default function FdCalculatorIndia() {
	const [principal, setPrincipal] = React.useState("100000");
	const [rate, setRate] = React.useState("7");
	const [years, setYears] = React.useState("5");
	const [months, setMonths] = React.useState("0");
	const [days, setDays] = React.useState("0");
	const [payout, setPayout] = React.useState<FdPayout>("maturity");
	const [senior, setSenior] = React.useState<"regular" | "senior">("regular");

	const amount = readNumber(principal);
	const percent = readNumber(rate);
	const [y, m, d] = [years, months, days].map((text) => (text.trim() ? readNumber(text) : 0));
	const tenure = y !== null && m !== null && d !== null ? fdDays(y, m, d) : -1;

	const error =
		amount === null || amount <= 0
			? "Enter the deposit amount, above zero."
			: amount > 1e12
				? "Enter a deposit of up to ₹1,00,000 crore."
				: percent === null || percent <= 0 || percent > 20
					? "Enter an interest rate above 0% and up to 20% a year."
					: y === null || m === null || d === null || y < 0 || m < 0 || d < 0 || !Number.isInteger(m) || !Number.isInteger(d) || !Number.isInteger(y)
						? "Use whole numbers for years, months and days."
						: tenure < 7
							? "The shortest fixed deposit is 7 days."
							: tenure > 7305
								? "Enter a period of up to 20 years."
								: null;

	const result = React.useMemo(
		() =>
			error || amount === null || percent === null || y === null || m === null || d === null
				? null
				: calculateFd({ principal: amount, rate: percent, years: y, months: m, days: d, payout }),
		[error, amount, percent, y, m, d, payout],
	);

	const regular = result && result.payoutAmount > 0;
	const topYear = result ? (regular ? result.payoutAmount * (payout === "quarterly" ? 4 : 12) : Math.max(...result.rows.map((r) => r.interest))) : 0;
	const limit = TDS_LIMIT[senior];

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Your deposit" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ToolField label="Deposit amount (₹)" inputMode="decimal" value={principal} onChange={(e) => setPrincipal(e.target.value)} />
							<ToolField label="Interest rate (% a year)" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} />
						</div>
						<div className="grid grid-cols-3 gap-3">
							<ToolField label="Years" inputMode="numeric" value={years} onChange={(e) => setYears(e.target.value)} />
							<ToolField label="Months" inputMode="numeric" value={months} onChange={(e) => setMonths(e.target.value)} />
							<ToolField label="Days" inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value)} />
						</div>
						<p className="text-xs text-(--color-text-secondary)">For a 444-day deposit, enter 0 years, 0 months and 444 days.</p>
						<div className="space-y-1.5">
							<p className="text-sm font-medium text-(--color-text-primary)">Interest is paid</p>
							<ToolModeTabs tabs={PAYOUTS} value={payout} onChange={(value) => setPayout(value as FdPayout)} ariaLabel="When interest is paid" />
						</div>
						<ToolField label="Age of the depositor (for the TDS limit)">
							<select
								className="h-11 min-h-11 w-full rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) px-3 text-base sm:text-sm text-(--color-text-primary) outline-none focus-visible:border-(--color-accent) focus-visible:ring-2 focus-visible:ring-(--color-accent)/30"
								value={senior}
								onChange={(e) => setSenior(e.target.value as "regular" | "senior")}
							>
								<option value="regular">Below 60</option>
								<option value="senior">60 or older</option>
							</select>
						</ToolField>
						{error && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{error}
							</p>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title={regular ? "Your payout" : "At maturity"} />
						{result && amount !== null && (
							<>
								<div>
									<p className="text-sm text-(--color-text-secondary)">{regular ? (payout === "quarterly" ? "Interest every quarter" : "Interest every month") : "Maturity value"}</p>
									<p className="text-3xl font-bold tabular-nums break-words text-(--color-text-primary)">{inr.format(regular ? result.payoutAmount : result.maturity)}</p>
								</div>
								<dl className={`${DS.panel.divider} space-y-2 text-sm`}>
									<Row label="Deposit" value={inr.format(amount)} />
									<Row label="Total interest" value={inr.format(result.interest)} />
									{regular && <Row label="Returned at maturity" value={inr.format(amount)} />}
									{!result.simpleInterest && !regular && <Row label="Effective yearly yield" value={`${result.effectiveYield.toFixed(2)}%`} />}
								</dl>
								<p className="text-xs leading-relaxed text-(--color-text-secondary)">
									{result.simpleInterest
										? "Up to 180 days, banks usually pay simple interest, so nothing is compounded here."
										: regular
											? payout === "monthly"
												? "Monthly payouts are slightly lower than a third of the quarterly payout, because the bank pays you early."
												: "Interest is paid out, so it does not earn interest itself."
											: `Interest is added every quarter, ${result.quarters} times in all${result.brokenDays >= 1 ? `, then simple interest for the last ${Math.round(result.brokenDays)} days` : ""}.`}
								</p>
								<p className="text-xs leading-relaxed text-(--color-text-secondary)">
									Most interest in one year: {inr.format(topYear)}. That is {topYear > limit ? "above" : "within"} the {inr.format(limit)} a bank may pay in a tax year without deducting tax (TDS), as long as you have no
									other deposits there. The figures above are before TDS.
								</p>
							</>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
			{result && result.rows.length > 1 && (
				<ToolPanel>
					<ToolSectionTitle title="Year by year" subtitle="Years counted from the day of the deposit." />
					<div className="overflow-x-auto">
						<table className="w-full text-sm">
							<thead>
								<tr className="text-right text-(--color-text-secondary)">
									<th scope="col" className="py-2 pr-3 text-left font-medium">Year</th>
									<th scope="col" className="py-2 pr-3 font-medium">Interest</th>
									<th scope="col" className="py-2 font-medium">Balance</th>
								</tr>
							</thead>
							<tbody>
								{result.rows.map((row) => (
									<tr key={row.year} className="border-t border-(--color-border) text-right tabular-nums">
										<td className="py-1.5 pr-3 text-left">{row.year}</td>
										<td className="py-1.5 pr-3">{inr.format(row.interest)}</td>
										<td className="py-1.5">{inr.format(row.closing)}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</ToolPanel>
			)}
		</ToolShell>
	);
}

function Row({ label, value }: { label: string; value: string }) {
	return (
		<div className="flex justify-between gap-4">
			<dt className="text-(--color-text-secondary)">{label}</dt>
			<dd className="font-semibold tabular-nums">{value}</dd>
		</div>
	);
}
