"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, RefreshCw } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CURRENCIES, RATES_HOST, RATES_URL, convert, crossRate, rateText, readRates, type RateTable } from "@/lib/calculators/currency";
import { MAX_AMOUNT, plain, readOr } from "@/lib/calculators/daily-money";
import { CalcError, CalcResult } from "./CalcResult";

/** Amount with the number of decimals the currency really uses, such as 0 for yen and 3 for dinars. */
function inCurrency(value: number, code: string): string {
	return new Intl.NumberFormat("en-US", { style: "currency", currency: code, currencyDisplay: "code" }).format(value).replace(/\u00a0/g, " ");
}

function dayText(iso: string): string {
	const [y, m, d] = iso.split("-").map(Number);
	return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(Date.UTC(y, m - 1, d));
}

export default function CurrencyConverter() {
	const [amount, setAmount] = useState("100");
	const [from, setFrom] = useState("USD");
	const [to, setTo] = useState("EUR");
	const [table, setTable] = useState<RateTable | null>(null);
	const [typedRate, setTypedRate] = useState("");
	const [markup, setMarkup] = useState("");
	const [busy, setBusy] = useState(false);
	const [loadError, setLoadError] = useState<string | null>(null);
	const abort = useRef<AbortController | null>(null);

	useEffect(() => () => abort.current?.abort(), []);

	const loadRates = async () => {
		abort.current?.abort();
		const controller = new AbortController();
		abort.current = controller;
		const timer = setTimeout(() => controller.abort("timeout"), 15_000);
		setBusy(true);
		setLoadError(null);
		try {
			const response = await fetch(RATES_URL, { signal: controller.signal, credentials: "omit", referrerPolicy: "no-referrer" });
			if (!response.ok) throw new Error(`status ${response.status}`);
			const next = readRates(await response.json());
			setTable(next);
			setTypedRate("");
		} catch {
			// Unmounted or replaced by a newer click: nothing to report.
			if (abort.current !== controller || (controller.signal.aborted && controller.signal.reason !== "timeout")) return;
			setLoadError(`The rates could not be loaded from ${RATES_HOST}. Check your connection and try again, or type the rate your bank quotes.`);
		} finally {
			clearTimeout(timer);
			if (abort.current === controller) setBusy(false);
		}
	};

	const changePair = (nextFrom: string, nextTo: string) => {
		setFrom(nextFrom);
		setTo(nextTo);
		// A typed rate belongs to the pair it was typed for.
		setTypedRate("");
	};

	const published = table ? crossRate(table, from, to) : null;
	const ownRate = typedRate.trim() !== "";
	const value = readOr(amount, 0);
	const cut = readOr(markup, 0);
	const rate = ownRate ? readOr(typedRate, 0) : from === to ? 1 : (published?.rate ?? null);

	let error: string | null = null;
	if (value === null || value < 0 || value > MAX_AMOUNT) error = "Enter the amount as a number, 0 or more.";
	else if (ownRate && (rate === null || rate <= 0)) error = "Enter the exchange rate as a number above 0.";
	else if (cut === null || cut < 0 || cut >= 100) error = "Enter the bank or card markup as a percentage from 0 to under 100.";

	const ready = !error && value !== null && cut !== null && rate !== null;
	const source = ownRate
		? "Your own rate"
		: from === to
			? "Both sides are the same currency."
			: published
				? `Reference rate dated ${dayText(published.date)}, from Frankfurter`
				: "";

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<ArrowLeftRight className="h-4 w-4" aria-hidden="true" />} title="Amount and currencies" />
						<ToolField label="Amount" inputMode="decimal" autoComplete="off" value={amount} onChange={(e) => setAmount(e.target.value)} />
						<div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
							<ToolField label="From" fieldId="cur-from" className="min-w-0">
								<Select value={from} onValueChange={(v) => changePair(v, to)}>
									<SelectTrigger id="cur-from" className="w-full">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{CURRENCIES.map(([code, name]) => (
											<SelectItem key={code} value={code}>
												{`${code} – ${name}`}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</ToolField>
							<Button type="button" variant="outline" aria-label={`Swap ${from} and ${to}`} onClick={() => changePair(to, from)}>
								<ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
								<span className="sm:hidden">Swap</span>
							</Button>
							<ToolField label="To" fieldId="cur-to" className="min-w-0">
								<Select value={to} onValueChange={(v) => changePair(from, v)}>
									<SelectTrigger id="cur-to" className="w-full">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{CURRENCIES.map(([code, name]) => (
											<SelectItem key={code} value={code}>
												{`${code} – ${name}`}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</ToolField>
						</div>
						<div className="space-y-2">
							<Button type="button" onClick={loadRates} disabled={busy}>
								<RefreshCw className="h-4 w-4" aria-hidden="true" />
								{busy ? "Loading rates…" : table ? "Load rates again" : "Get the latest rates"}
							</Button>
							<p className="text-xs text-(--color-text-secondary)">
								Asks {RATES_HOST} for one list of rates. Your amount and your currencies are not sent.
							</p>
							{loadError && <CalcError>{loadError}</CalcError>}
						</div>
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ToolField
								label={`Or type a rate: 1 ${from} in ${to}`}
								inputMode="decimal"
								autoComplete="off"
								placeholder={published ? rateText(published.rate) : "e.g. 0.92"}
								value={typedRate}
								onChange={(e) => setTypedRate(e.target.value)}
								hint="Replaces the loaded rate. Clear it to go back."
							/>
							<ToolField label="Bank or card markup (%)" inputMode="decimal" autoComplete="off" placeholder="0" value={markup} onChange={(e) => setMarkup(e.target.value)} hint="Taken off the result to show what you would really get." />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="Result" />
						{error ? (
							<CalcError>{error}</CalcError>
						) : ready ? (
							<CalcResult
								label={`${inCurrency(value, from)} is`}
								value={inCurrency(convert(value, rate, cut), to)}
								detail={cut > 0 ? `after a ${plain(cut)}% markup. Without it: ${inCurrency(convert(value, rate), to)}.` : undefined}
								rows={
									from === to && !ownRate
										? []
										: [
												[`1 ${from}`, `${rateText(rate)} ${to}`],
												[`1 ${to}`, `${rateText(1 / rate)} ${from}`],
											]
								}
								note={source}
							/>
						) : (
							<p className="text-sm text-(--color-text-secondary)">No rate yet. Press Get the latest rates, or type the rate you were quoted, and the answer appears here.</p>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
