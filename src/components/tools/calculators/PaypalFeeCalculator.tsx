"use client";

import { useState } from "react";
import { Receipt } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MAX_AMOUNT, money, plain, readOr } from "@/lib/calculators/daily-money";
import { PAYPAL_CHECKED, PAYPAL_SCHEDULES, chargeFor, feeOn } from "@/lib/calculators/paypal-fees";
import { CalcError, CalcResult } from "./CalcResult";

const OTHER = "other";

export default function PaypalFeeCalculator() {
	const [amount, setAmount] = useState("100");
	const [country, setCountry] = useState<string>("us");
	const [type, setType] = useState("checkout");
	const [buyer, setBuyer] = useState("home");
	const [percent, setPercent] = useState("3.49");
	const [abroad, setAbroad] = useState("0");
	const [fixed, setFixed] = useState("0.49");

	const schedule = PAYPAL_SCHEDULES.find((s) => s.id === country);

	const applyRate = (nextCountry: string, nextType: string, nextBuyer: string) => {
		const next = PAYPAL_SCHEDULES.find((s) => s.id === nextCountry);
		setCountry(nextCountry);
		if (!next) return;
		const rate = next.rates.find((r) => r.id === nextType) ?? next.rates[0];
		const place = next.buyers.find((b) => b.id === nextBuyer) ?? next.buyers[0];
		setType(rate.id);
		setBuyer(place.id);
		setPercent(String(rate.percent));
		setFixed(rate.fixed.toFixed(2));
		setAbroad(String(place.extraPercent));
	};

	const a = readOr(amount, 0);
	const p = readOr(percent, 0);
	const x = readOr(abroad, 0);
	const f = readOr(fixed, 0);
	const currency = schedule ? ` ${schedule.currency}` : "";

	let error: string | null = null;
	let result: React.ReactNode = null;
	if (a === null || a <= 0 || a > MAX_AMOUNT) error = "Enter the payment as a number above 0.";
	else if (p === null || p < 0 || p > 50 || x === null || x < 0 || x > 50) error = "Enter the percentages as numbers from 0 to 50.";
	else if (f === null || f < 0 || f > 10_000) error = "Enter the fixed fee as a number, 0 or more.";
	else {
		const rate = p + x;
		const r = feeOn(a, rate, f);
		const charge = chargeFor(a, rate, f);
		result = (
			<CalcResult
				label="You receive"
				value={`${money(r.net)}${currency}`}
				detail={r.net < 0 ? "The fee is larger than the payment, so nothing would be left." : undefined}
				rows={[
					["PayPal fee", money(r.fee)],
					["Fee as a share of the payment", `${plain(r.effectivePercent)}%`],
					[`To keep ${money(a)}, ask for`, money(charge)],
				]}
				note={`Fee = payment × ${plain(rate, 3)}% + ${money(f)}. The percentage is worked out on the whole payment, not only on the price of the item.`}
			/>
		);
	}

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Receipt className="h-4 w-4" aria-hidden="true" />} title="Payment" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ToolField label="Payment amount" inputMode="decimal" autoComplete="off" value={amount} onChange={(e) => setAmount(e.target.value)} />
							<ToolField label="Your PayPal account is in" fieldId="pp-country">
								<Select value={country} onValueChange={(v) => applyRate(v, "", "home")}>
									<SelectTrigger id="pp-country" className="w-full">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{PAYPAL_SCHEDULES.map((s) => (
											<SelectItem key={s.id} value={s.id}>
												{s.label}
											</SelectItem>
										))}
										<SelectItem value={OTHER}>Another country (type the rates)</SelectItem>
									</SelectContent>
								</Select>
							</ToolField>
							{schedule && (
								<>
									<ToolField label="How you are paid" fieldId="pp-type" className="sm:col-span-2">
										<Select value={type} onValueChange={(v) => applyRate(country, v, buyer)}>
											<SelectTrigger id="pp-type" className="w-full">
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												{schedule.rates.map((r) => (
													<SelectItem key={r.id} value={r.id}>
														{r.label}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</ToolField>
									<ToolField label="Where the buyer is" fieldId="pp-buyer" className="sm:col-span-2">
										<Select value={buyer} onValueChange={(v) => applyRate(country, type, v)}>
											<SelectTrigger id="pp-buyer" className="w-full">
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												{schedule.buyers.map((b) => (
													<SelectItem key={b.id} value={b.id}>
														{b.label}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</ToolField>
								</>
							)}
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Rates used" subtitle="Filled in from the choices above. Change any of them to match your own account." />
						<div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-3">
							<ToolField label="Percent fee (%)" inputMode="decimal" autoComplete="off" value={percent} onChange={(e) => setPercent(e.target.value)} />
							<ToolField label="Abroad, added (%)" inputMode="decimal" autoComplete="off" value={abroad} onChange={(e) => setAbroad(e.target.value)} />
							<ToolField label="Fixed fee" inputMode="decimal" autoComplete="off" value={fixed} onChange={(e) => setFixed(e.target.value)} />
						</div>
						<p className="text-xs leading-relaxed text-(--color-text-secondary)">
							{schedule
								? `Standard merchant rates from PayPal's own fee schedule for the ${schedule.id === "us" ? "United States" : "United Kingdom"}, last updated ${schedule.updated}. Checked ${PAYPAL_CHECKED}. PayPal changes these, so compare with the fee page in your account.`
								: "PayPal sets fees country by country. Open the merchant fees page for your country, then type its percentage and fixed fee here."}
						</p>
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
