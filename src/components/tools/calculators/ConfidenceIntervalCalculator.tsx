"use client";

import { useMemo, useState } from "react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolField, ToolModeTabs, DS } from "@/components/tools/shared/design-system";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { meanInterval, sampleSizeForMean, waldInterval, wilsonInterval, type Interval } from "@/lib/calculators/confidence-interval";

type Mode = "mean" | "proportion";
type Method = "t" | "z";

const LEVELS = ["80", "90", "95", "98", "99", "99.9"];

/** "1,250.5" and "-3" are read, anything else is NaN. */
function num(raw: string): number {
	const text = raw.trim().replace(/−/g, "-").replace(/,(?=\d{3}\b)/g, "");
	return /^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(text) ? Number(text) : Number.NaN;
}
const show = (value: number, digits = 6) => {
	if (value !== 0 && (Math.abs(value) >= 1e12 || Math.abs(value) < 1e-6)) return value.toExponential(4).replace(/e\+?(-?\d+)/, " × 10^$1").replace(/-/g, "−");
	return String(Number(value.toPrecision(digits))).replace("-", "−");
};
/** Ends of the interval keep enough decimals to show the margin. */
const bound = (value: number, margin: number) => {
	const decimals = margin > 0 ? Math.min(12, Math.max(0, 3 - Math.floor(Math.log10(margin)))) : 6;
	return Math.abs(value) >= 1e12 ? show(value) : String(Number(value.toFixed(decimals))).replace("-", "−");
};
const percent = (value: number) => `${(value * 100).toFixed(2)}%`;

export default function ConfidenceIntervalCalculator() {
	const [mode, setMode] = useState<Mode>("mean");
	const [mean, setMean] = useState("50");
	const [sd, setSd] = useState("5");
	const [size, setSize] = useState("30");
	const [method, setMethod] = useState<Method>("t");
	const [successes, setSuccesses] = useState("520");
	const [asked, setAsked] = useState("1000");
	const [level, setLevel] = useState("95");

	const { interval, wald, error } = useMemo((): { interval: Interval | null; wald: Interval | null; error: string } => {
		const problem = (message: string) => ({ interval: null, wald: null, error: message });
		const confidence = Number(level) / 100;
		if (mode === "mean") {
			const [m, s, n] = [num(mean), num(sd), num(size)];
			if (!Number.isFinite(m)) return problem("Enter the sample mean as a number.");
			if (!(s >= 0) || !Number.isFinite(s)) return problem("Enter a standard deviation of 0 or more.");
			if (!Number.isInteger(n) || n < 1 || n > 1e12) return problem("Enter the sample size as a whole number.");
			if (n < 2 && method === "t") return problem("A t interval needs at least 2 values, because one value says nothing about spread.");
			return { interval: meanInterval(m, s, n, confidence, method), wald: null, error: "" };
		}
		const [x, n] = [num(successes), num(asked)];
		if (!Number.isInteger(n) || n < 1 || n > 1e12) return problem("Enter the sample size as a whole number from 1 up.");
		if (!Number.isInteger(x) || x < 0) return problem("Enter the number who said yes as a whole number from 0 up.");
		if (x > n) return problem("The count cannot be larger than the sample.");
		return { interval: wilsonInterval(x, n, confidence), wald: waldInterval(x, n, confidence), error: "" };
	}, [mode, mean, sd, size, method, successes, asked, level]);

	const [x, n] = [num(successes), num(asked)];
	const halfMargin = interval && interval.margin > 0 ? sampleSizeForMean(num(sd), interval.margin / 2, Number(level) / 100, method) : null;

	return (
		<ToolShell>
			<ToolModeTabs
				tabs={[
					{ value: "mean", label: "Mean" },
					{ value: "proportion", label: "Proportion" },
				]}
				value={mode}
				onChange={(v) => setMode(v as Mode)}
				ariaLabel="What you are estimating"
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle
							title={mode === "mean" ? "Your sample" : "Your survey or test"}
							subtitle={mode === "mean" ? "Averages of measurements, such as weights, times or scores." : "Counts of yes and no, such as voters, defects or conversions."}
						/>
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							{mode === "mean" ? (
								<>
									<ToolField label="Sample mean" inputMode="decimal" autoComplete="off" value={mean} onChange={(e) => setMean(e.target.value)} />
									<ToolField label="Standard deviation" inputMode="decimal" autoComplete="off" value={sd} onChange={(e) => setSd(e.target.value)} />
									<ToolField label="Sample size (n)" inputMode="numeric" autoComplete="off" value={size} onChange={(e) => setSize(e.target.value)} />
								</>
							) : (
								<>
									<ToolField label="Number with the trait" inputMode="numeric" autoComplete="off" value={successes} onChange={(e) => setSuccesses(e.target.value)} hint="Said yes, clicked, failed and so on." />
									<ToolField label="Sample size (n)" inputMode="numeric" autoComplete="off" value={asked} onChange={(e) => setAsked(e.target.value)} />
								</>
							)}
							<ToolField label="Confidence level" fieldId="ci-level">
								<Select value={level} onValueChange={setLevel}>
									<SelectTrigger id="ci-level" className="w-full">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{LEVELS.map((l) => (
											<SelectItem key={l} value={l}>{`${l}%`}</SelectItem>
										))}
									</SelectContent>
								</Select>
							</ToolField>
							{mode === "mean" && (
								<ToolField label="Standard deviation comes from" fieldId="ci-method" className="sm:col-span-2">
									<Select value={method} onValueChange={(v) => setMethod(v as Method)}>
										<SelectTrigger id="ci-method" className="w-full">
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="t">This sample (t interval)</SelectItem>
											<SelectItem value="z">The whole population, known (z interval)</SelectItem>
										</SelectContent>
									</Select>
								</ToolField>
							)}
						</div>
						{error && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{error}
							</p>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title={`${level}% confidence interval`} />
						{!interval && <p className="text-sm text-(--color-text-secondary)">The interval appears here once the entries are complete.</p>}
						{interval && mode === "mean" && (
							<>
								<p className="break-words text-3xl font-bold tracking-tight">
									{bound(interval.low, interval.margin)} to {bound(interval.high, interval.margin)}
								</p>
								<p className="text-sm">{`${show(num(mean))} ± ${show(interval.margin)}`}</p>
								<div className={DS.panel.divider}>
									<p className="text-xs font-medium">How it was worked out</p>
									<ul className="mt-1.5 space-y-1 text-xs text-(--color-text-secondary)">
										<li>{`Standard error = ${show(num(sd))} ÷ √${show(num(size))} = ${show(interval.standardError)}`}</li>
										<li>{method === "t" ? `Critical t with ${show(num(size) - 1)} degrees of freedom = ${show(interval.critical)}` : `Critical z = ${show(interval.critical)}`}</li>
										<li>{`Margin of error = ${show(interval.critical)} × ${show(interval.standardError)} = ${show(interval.margin)}`}</li>
									</ul>
								</div>
								{halfMargin !== null && num(sd) > 0 && (
									<p className="text-xs text-(--color-text-secondary)">{`To halve this margin, plan for a sample of about ${halfMargin.toLocaleString("en-US")}.`}</p>
								)}
							</>
						)}
						{interval && wald && mode === "proportion" && (
							<>
								<p className="break-words text-3xl font-bold tracking-tight">
									{percent(interval.low)} to {percent(interval.high)}
								</p>
								<p className="text-sm">{`Sample proportion: ${percent(x / n)}. This is the Wilson interval.`}</p>
								<div className={DS.panel.divider}>
									<p className="text-xs font-medium">Textbook formula, p ± z√(p(1 − p)/n)</p>
									<ul className="mt-1.5 space-y-1 text-xs text-(--color-text-secondary)">
										<li>{`${percent(wald.low)} to ${percent(wald.high)}`}</li>
										<li>{`Critical z = ${show(wald.critical)}, standard error = ${percent(wald.standardError)}`}</li>
										<li>{`Margin of error = ${percent(wald.margin)}`}</li>
										{(x < 10 || n - x < 10) && <li>Fewer than 10 in one of the two groups: use the Wilson interval above, the textbook formula is unreliable here.</li>}
									</ul>
								</div>
							</>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
