"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import { Calculator } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AdPlacement from "@/components/ads/AdPlacement";
import dynamic from "next/dynamic";
import { ToolField, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Textarea } from "@/components/ui/textarea";
import { parseNumberList, show, sum } from "@/lib/calculators/descriptive-stats";

const MortgageCalc = dynamic(() => import("@/components/tools/calculators/MortgageCalculator"));
const CarLoanCalc = dynamic(() => import("@/components/tools/calculators/CarLoanCalculator"));
const SavingsGoalCalc = dynamic(() => import("@/components/tools/calculators/SavingsGoalCalculator"));
const InflationCalc = dynamic(() => import("@/components/tools/calculators/InflationCalculator"));
const BreakEvenCalc = dynamic(() => import("@/components/tools/calculators/BreakEvenCalculator"));

export type CalcKind =
	| "percentage-calculator"
	| "gst-calculator"
	| "loan-calculator"
	| "sales-tax-calculator"
	| "average-calculator"
	| "adsense-calculator"
	| "compound-interest-calculator"
	| "mortgage-calculator"
	| "car-loan-calculator"
	| "roi-calculator"
	| "savings-goal-calculator"
	| "bmi-calculator"
	| "fuel-cost-calculator"
	| "inflation-calculator"
	| "break-even-calculator";

export default function BuiltInCalculators({ kind }: { kind: CalcKind }) {
	if (kind === "percentage-calculator") return <PctCalc />;
	if (kind === "gst-calculator") return <GstCalc />;
	if (kind === "loan-calculator") return <LoanCalc />;
	if (kind === "sales-tax-calculator") return <SalesTaxCalc />;
	if (kind === "average-calculator") return <AverageCalc />;
	if (kind === "adsense-calculator") return <AdsenseCalc />;
	if (kind === "compound-interest-calculator") return <CompoundInterestCalc />;
	if (kind === "mortgage-calculator") return <MortgageCalc />;
	if (kind === "car-loan-calculator") return <CarLoanCalc />;
	if (kind === "roi-calculator") return <RoiCalc />;
	if (kind === "savings-goal-calculator") return <SavingsGoalCalc />;
	if (kind === "bmi-calculator") return <BmiCalc />;
	if (kind === "fuel-cost-calculator") return <FuelCostCalc />;
	if (kind === "inflation-calculator") return <InflationCalc />;
	if (kind === "break-even-calculator") return <BreakEvenCalc />;
	return null;
}

function Field({
	id,
	label,
	value,
	onChange,
	type = "text",
}: {
	id: string;
	label: string;
	value: string;
	onChange: (v: string) => void;
	type?: string;
}) {
	return (
		<div className="space-y-1.5">
			<Label className="" htmlFor={id}>
				{label}
			</Label>
			<Input
				className=""
				id={id}
				type={type}
				value={value}
				onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
			/>
		</div>
	);
}

function PctCalc() {
	const [part, setPart] = useState("");
	const [whole, setWhole] = useState("");
	const out = useMemo(() => {
		const p = Number(part);
		const w = Number(whole);
		if (!Number.isFinite(p) || !Number.isFinite(w) || w === 0) return "";
		return `${((p / w) * 100).toFixed(4)}%`;
	}, [part, whole]);
	return (
		<Card className="">
			<CardHeader className="">
				<CardTitle className="flex items-center gap-2 text-lg">
					<Calculator className="h-5 w-5" />
					Percentage
				</CardTitle>
			</CardHeader>
			<CardContent className="grid gap-4 md:grid-cols-2">
				<Field id="p" label="Part" value={part} onChange={setPart} />
				<Field id="w" label="Whole" value={whole} onChange={setWhole} />
				<div className="md:col-span-2 space-y-1">
					<Label>Result</Label>
					<Input readOnly className="font-mono bg-muted/40" value={out} />
				</div>
			</CardContent>
		</Card>
	);
}

function GstCalc() {
	const [amount, setAmount] = useState("118");
	const [rate, setRate] = useState("18");
	// "add": amount is the GST-exclusive base. "remove": amount already includes GST.
	const [mode, setMode] = useState<"add" | "remove">("remove");
	// Intra-state supply splits GST into CGST + SGST (half each); inter-state is IGST.
	const [supply, setSupply] = useState<"intra" | "inter">("intra");
	const { base, tax, total, cgst, sgst, igst } = useMemo(() => {
		const a = Number(amount);
		const r = Number(rate) / 100;
		if (!Number.isFinite(a) || !Number.isFinite(r) || r < 0)
			return { base: "", tax: "", total: "", cgst: "", sgst: "", igst: "" };
		const baseAmt = mode === "add" ? a : a / (1 + r);
		const taxAmt = mode === "add" ? a * r : a - baseAmt;
		const half = (taxAmt / 2).toFixed(2);
		return {
			base: baseAmt.toFixed(2),
			tax: taxAmt.toFixed(2),
			total: (baseAmt + taxAmt).toFixed(2),
			cgst: supply === "intra" ? half : "0.00",
			sgst: supply === "intra" ? half : "0.00",
			igst: supply === "inter" ? taxAmt.toFixed(2) : "0.00",
		};
	}, [amount, rate, mode, supply]);
	const selectCls =
		"h-9 w-full rounded-lg border border-border/35 bg-background px-3 text-sm";
	return (
		<Card className="">
			<CardHeader className="">
				<CardTitle className="text-lg">GST breakdown</CardTitle>
			</CardHeader>
			<CardContent className="grid gap-4 md:grid-cols-2">
				<div className="space-y-1">
					<Label htmlFor="gst-mode">Mode</Label>
					<select
						id="gst-mode"
						className={selectCls}
						value={mode}
						onChange={(e) => setMode(e.target.value as "add" | "remove")}
					>
						<option value="add">Add GST to base amount (exclusive)</option>
						<option value="remove">Remove GST from total (inclusive)</option>
					</select>
				</div>
				<div className="space-y-1">
					<Label htmlFor="gst-supply">Supply type</Label>
					<select
						id="gst-supply"
						className={selectCls}
						value={supply}
						onChange={(e) => setSupply(e.target.value as "intra" | "inter")}
					>
						<option value="intra">Intra-state (CGST + SGST)</option>
						<option value="inter">Inter-state (IGST)</option>
					</select>
				</div>
				<Field
					id="a"
					label={mode === "add" ? "Exclusive base amount" : "GST-inclusive total amount"}
					value={amount}
					onChange={setAmount}
				/>
				<Field id="r" label="GST rate (%)" value={rate} onChange={setRate} />
				<Input readOnly className="bg-muted/40" value={`Base (excl. GST): ${base}`} />
				<Input readOnly className="bg-muted/40" value={`GST amount: ${tax}`} />
				{supply === "intra" ? (
					<>
						<Input readOnly className="bg-muted/40" value={`CGST (${Number(rate) / 2 || 0}%): ${cgst}`} />
						<Input readOnly className="bg-muted/40" value={`SGST (${Number(rate) / 2 || 0}%): ${sgst}`} />
					</>
				) : (
					<div className="md:col-span-2">
						<Input readOnly className="bg-muted/40" value={`IGST (${rate}%): ${igst}`} />
					</div>
				)}
				<div className="md:col-span-2">
					<Input readOnly className="bg-muted/40" value={`Total (incl. GST): ${total}`} />
				</div>
				<div className="md:col-span-2 shrink-0">
					<AdPlacement placement="in-content" slug="gst-calculator" category="calculators" />
				</div>
				<p className="text-xs text-muted-foreground md:col-span-2">
					Inclusive mode extracts the base as total / (1 + rate). Intra-state GST splits
					equally into CGST and SGST; inter-state GST is charged as IGST. Confirm rounding
					rules on real invoices.
				</p>
			</CardContent>
		</Card>
	);
}

function LoanCalc() {
	const [p, setP] = useState("200000");
	const [apr, setApr] = useState("6.5");
	const [years, setYears] = useState("30");
	const pay = useMemo(() => {
		const principal = Number(p);
		const r = Number(apr) / 100 / 12;
		const n = Number(years) * 12;
		if (!Number.isFinite(principal) || !Number.isFinite(r) || !Number.isFinite(n) || n <= 0)
			return "";
		if (r === 0) return (principal / n).toFixed(2);
		const pow = (1 + r) ** n;
		const m = (principal * r * pow) / (pow - 1);
		return Number.isFinite(m) ? m.toFixed(2) : "";
	}, [p, apr, years]);
	return (
		<Card className="">
			<CardHeader className="">
				<CardTitle className="text-lg">Monthly payment (EMI)</CardTitle>
			</CardHeader>
			<CardContent className="grid gap-4 md:grid-cols-3">
				<Field id="prin" label="Principal" value={p} onChange={setP} />
				<Field id="apr" label="APR %" value={apr} onChange={setApr} />
				<Field id="y" label="Years" value={years} onChange={setYears} />
				<div className="md:col-span-3">
					<Field id="mp" label="Monthly payment" value={pay} onChange={() => {}} />
				</div>
			</CardContent>
		</Card>
	);
}

function SalesTaxCalc() {
	const [net, setNet] = useState("100");
	const [rate, setRate] = useState("8");
	const { tax, gross } = useMemo(() => {
		const n = Number(net);
		const r = Number(rate) / 100;
		if (!Number.isFinite(n) || !Number.isFinite(r)) return { tax: "", gross: "" };
		const t = n * r;
		return { tax: t.toFixed(2), gross: (n + t).toFixed(2) };
	}, [net, rate]);
	return (
		<Card className="">
			<CardHeader className="">
				<CardTitle className="text-lg">Sales tax</CardTitle>
			</CardHeader>
			<CardContent className="grid gap-4 md:grid-cols-2">
				<Field id="n" label="Net amount" value={net} onChange={setNet} />
				<Field id="rt" label="Tax rate %" value={rate} onChange={setRate} />
				<Field id="tx" label="Tax" value={tax} onChange={() => {}} />
				<Field id="gr" label="Gross" value={gross} onChange={() => {}} />
			</CardContent>
		</Card>
	);
}

function AverageCalc() {
	const [txt, setTxt] = useState("7, 9, 2, 4, 8, 9");
	const { stats, error } = useMemo(() => {
		let nums: number[];
		try {
			nums = parseNumberList(txt);
		} catch (e) {
			return { stats: null, error: e instanceof Error ? e.message : "Enter a list of numbers." };
		}
		const sorted = [...nums].sort((a, b) => a - b);
		const total = sum(nums);
		const mid = Math.floor(sorted.length / 2);
		const median = sorted.length % 2 === 1 ? sorted[mid] : sorted[mid - 1] + (sorted[mid] - sorted[mid - 1]) / 2;
		const freq = new Map<number, number>();
		for (const n of nums) freq.set(n, (freq.get(n) ?? 0) + 1);
		const maxFreq = [...freq.values()].reduce((a, b) => Math.max(a, b), 0);
		const modes = [...freq.entries()].filter(([, c]) => c === maxFreq).map(([n]) => n);
		const fmt = (n: number) => show(n, 10);
		return {
			error: "",
			stats: {
				Mean: fmt(total / nums.length),
				Median: fmt(median),
				Mode: maxFreq === 1 ? "None, no value repeats" : `${modes.slice(0, 10).map(fmt).join(", ")}${modes.length > 10 ? " and more" : ""} (${maxFreq} times)`,
				"Range (max − min)": fmt(sorted[sorted.length - 1] - sorted[0]),
				Sum: fmt(total),
				Count: String(nums.length),
				Smallest: fmt(sorted[0]),
				Largest: fmt(sorted[sorted.length - 1]),
			},
		};
	}, [txt]);
	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="Your numbers" fieldId="nums" hint="Separate them with commas, spaces or new lines. A column copied from a spreadsheet works.">
					<Textarea value={txt} onChange={(e) => setTxt(e.target.value)} rows={4} inputMode="decimal" className="font-mono" />
				</ToolField>
				{error && (
					<p role="alert" className="text-sm text-(--color-text-error)">
						{error}
					</p>
				)}
				{stats && (
					<dl aria-live="polite" className="grid grid-cols-2 gap-3 md:grid-cols-4">
						{Object.entries(stats).map(([name, value]) => (
							<div key={name} className="min-w-0 rounded-(--radius-container) bg-(--color-background-muted) p-3">
								<dt className="text-xs text-(--color-text-secondary)">{name}</dt>
								<dd className="mt-1 break-words text-lg font-semibold">{value}</dd>
							</div>
						))}
					</dl>
				)}
			</ToolPanel>
		</ToolShell>
	);
}

function AdsenseCalc() {
	const [pv, setPv] = useState("50000");
	const [ctr, setCtr] = useState("1.5");
	const [cpc, setCpc] = useState("0.25");
	const [slots, setSlots] = useState("3");
	const [fill, setFill] = useState("90");

	const { monthly, daily, yearly, rpm, p1, p5, p10, p100 } = useMemo(() => {
		const p = Number(pv) || 0;
		const c = Number(ctr) / 100 || 0;
		const cp = Number(cpc) || 0;
		const s = Number(slots) || 0;
		const f = Number(fill) / 100 || 0;

		const totalAdImpressions = p * s * f;
		const totalClicks = totalAdImpressions * c;
		const monthlyEarn = totalClicks * cp;

		const dailyEarn = monthlyEarn / 30;
		const yearlyEarn = monthlyEarn * 12;
		const pageRpm = p > 0 ? (monthlyEarn / p) * 1000 : 0;

		const reqPvForEarn = (targetDaily: number) => {
			if (pageRpm === 0) return 0;
			return Math.ceil((targetDaily * 1000) / pageRpm);
		};

		return {
			monthly: monthlyEarn.toFixed(2),
			daily: dailyEarn.toFixed(2),
			yearly: yearlyEarn.toFixed(2),
			rpm: pageRpm.toFixed(2),
			p1: reqPvForEarn(1).toLocaleString(),
			p5: reqPvForEarn(5).toLocaleString(),
			p10: reqPvForEarn(10).toLocaleString(),
			p100: reqPvForEarn(100).toLocaleString(),
		};
	}, [pv, ctr, cpc, slots, fill]);

	return (
		<Card className="">
			<CardHeader className="">
				<CardTitle className="text-lg">Advanced AdSense Estimator</CardTitle>
			</CardHeader>
			<CardContent className="space-y-6">
				<div className="grid gap-4 md:grid-cols-3">
					<Field id="pv" label="Monthly Pageviews" value={pv} onChange={setPv} type="number" />
					<Field id="slots" label="Ad Slots per Page" value={slots} onChange={setSlots} type="number" />
					<Field id="fill" label="Fill Rate (%)" value={fill} onChange={setFill} type="number" />
					<Field id="ctr" label="Ad CTR (%)" value={ctr} onChange={setCtr} type="number" />
					<Field id="cpc" label="Average CPC ($)" value={cpc} onChange={setCpc} type="number" />
					<Field id="rpm_out" label="Calculated Page RPM ($)" value={rpm} onChange={() => {}} type="text" />
				</div>
				
				<div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
					<h3 className="text-sm font-semibold mb-3">Estimated Earnings</h3>
					<div className="grid gap-4 grid-cols-3 text-center">
						<div>
							<p className="text-2xl font-bold">${daily}</p>
							<p className="text-xs text-muted-foreground uppercase">Daily</p>
						</div>
						<div>
							<p className="text-2xl font-bold text-primary">${monthly}</p>
							<p className="text-xs text-muted-foreground uppercase">Monthly</p>
						</div>
						<div>
							<p className="text-2xl font-bold">${yearly}</p>
							<p className="text-xs text-muted-foreground uppercase">Yearly</p>
						</div>
					</div>
				</div>

				<div>
					<h3 className="text-sm font-semibold mb-3">Pageviews Required to Hit Goals</h3>
					<div className="grid gap-2 grid-cols-2 md:grid-cols-4">
						<div className="p-2 border rounded text-center">
							<p className="font-mono text-sm">{p1}</p>
							<p className="text-[10px] text-muted-foreground">for $1/day</p>
						</div>
						<div className="p-2 border rounded text-center">
							<p className="font-mono text-sm">{p5}</p>
							<p className="text-[10px] text-muted-foreground">for $5/day</p>
						</div>
						<div className="p-2 border rounded text-center">
							<p className="font-mono text-sm">{p10}</p>
							<p className="text-[10px] text-muted-foreground">for $10/day</p>
						</div>
						<div className="p-2 border rounded text-center">
							<p className="font-mono text-sm">{p100}</p>
							<p className="text-[10px] text-muted-foreground">for $100/day</p>
						</div>
					</div>
				</div>

				<p className="text-xs text-muted-foreground">
					Note: This calculates estimated Page RPM based on impression volume, fill rate, CTR, and CPC. Real AdSense revenue varies by niche, geography, seasonality, and ad visibility.
				</p>
			</CardContent>
		</Card>
	);
}

function CompoundInterestCalc() {
	const [principal, setPrincipal] = useState("10000");
	const [rate, setRate] = useState("7");
	const [years, setYears] = useState("10");
	const [freq, setFreq] = useState("12");
	const [contrib, setContrib] = useState("0");
	const { future, interest, contributed } = useMemo(() => {
		const p = Number(principal);
		const r = Number(rate) / 100;
		const t = Number(years);
		const n = Number(freq);
		const c = Number(contrib);
		if (![p, r, t, n, c].every(Number.isFinite) || n <= 0 || t < 0) {
			return { future: "", interest: "", contributed: "" };
		}
		const periodRate = r / n;
		const periods = n * t;
		const growth = (1 + periodRate) ** periods;
		const fromPrincipal = p * growth;
		const fromContrib = periodRate === 0 ? c * periods : c * ((growth - 1) / periodRate);
		const fv = fromPrincipal + fromContrib;
		const totalIn = p + c * periods;
		return {
			future: fv.toFixed(2),
			interest: (fv - totalIn).toFixed(2),
			contributed: totalIn.toFixed(2),
		};
	}, [principal, rate, years, freq, contrib]);
	return (
		<Card className="">
			<CardHeader className="">
				<CardTitle className="flex items-center gap-2 text-lg">
					<Calculator className="h-5 w-5" />
					Compound interest
				</CardTitle>
			</CardHeader>
			<CardContent className="grid gap-4 md:grid-cols-2">
				<Field id="ci-p" label="Initial amount" value={principal} onChange={setPrincipal} type="number" />
				<Field id="ci-r" label="Annual rate (%)" value={rate} onChange={setRate} type="number" />
				<Field id="ci-y" label="Years" value={years} onChange={setYears} type="number" />
				<Field id="ci-n" label="Compounds / year" value={freq} onChange={setFreq} type="number" />
				<Field id="ci-c" label="Added each period" value={contrib} onChange={setContrib} type="number" />
				<Input readOnly className="bg-muted/40" value={`Contributed: ${contributed}`} />
				<Input readOnly className="bg-muted/40" value={`Interest earned: ${interest}`} />
				<div className="md:col-span-2">
					<Field id="ci-fv" label="Future value" value={future} onChange={() => {}} />
				</div>
			</CardContent>
		</Card>
	);
}

function RoiCalc() {
	const [initial, setInitial] = useState("1000");
	const [finalV, setFinalV] = useState("1500");
	const [years, setYears] = useState("3");
	const { roi, gain, annualized } = useMemo(() => {
		const i = Number(initial);
		const f = Number(finalV);
		const y = Number(years);
		if (!Number.isFinite(i) || !Number.isFinite(f) || i === 0) return { roi: "", gain: "", annualized: "" };
		const netGain = f - i;
		const roiPct = (netGain / i) * 100;
		let ann = "";
		if (Number.isFinite(y) && y > 0 && f > 0) {
			ann = `${(((f / i) ** (1 / y) - 1) * 100).toFixed(2)}%`;
		}
		return { roi: `${roiPct.toFixed(2)}%`, gain: netGain.toFixed(2), annualized: ann };
	}, [initial, finalV, years]);
	return (
		<Card className="">
			<CardHeader className="">
				<CardTitle className="flex items-center gap-2 text-lg">
					<Calculator className="h-5 w-5" />
					Return on investment
				</CardTitle>
			</CardHeader>
			<CardContent className="grid gap-4 md:grid-cols-2">
				<Field id="roi-i" label="Initial investment" value={initial} onChange={setInitial} type="number" />
				<Field id="roi-f" label="Final value" value={finalV} onChange={setFinalV} type="number" />
				<Field id="roi-y" label="Holding period (years)" value={years} onChange={setYears} type="number" />
				<Input readOnly className="bg-muted/40" value={`Net gain: ${gain}`} />
				<Field id="roi-r" label="Total ROI" value={roi} onChange={() => {}} />
				<Field id="roi-a" label="Annualized ROI" value={annualized} onChange={() => {}} />
			</CardContent>
		</Card>
	);
}

function BmiCalc() {
	const [weight, setWeight] = useState("70");
	const [height, setHeight] = useState("175");
	const { bmi, category } = useMemo(() => {
		const w = Number(weight);
		const hCm = Number(height);
		if (!Number.isFinite(w) || !Number.isFinite(hCm) || hCm <= 0) return { bmi: "", category: "" };
		const h = hCm / 100;
		const value = w / (h * h);
		if (!Number.isFinite(value)) return { bmi: "", category: "" };
		let cat = "Normal weight";
		if (value < 18.5) cat = "Underweight";
		else if (value >= 25 && value < 30) cat = "Overweight";
		else if (value >= 30) cat = "Obese";
		return { bmi: value.toFixed(1), category: cat };
	}, [weight, height]);
	return (
		<Card className="">
			<CardHeader className="">
				<CardTitle className="flex items-center gap-2 text-lg">
					<Calculator className="h-5 w-5" />
					Body Mass Index
				</CardTitle>
			</CardHeader>
			<CardContent className="grid gap-4 md:grid-cols-2">
				<Field id="bmi-w" label="Weight (kg)" value={weight} onChange={setWeight} type="number" />
				<Field id="bmi-h" label="Height (cm)" value={height} onChange={setHeight} type="number" />
				<Field id="bmi-v" label="BMI" value={bmi} onChange={() => {}} />
				<Field id="bmi-c" label="Category" value={category} onChange={() => {}} />
				<p className="text-xs text-muted-foreground md:col-span-2">
					BMI is a general screening metric and does not account for muscle mass or body composition.
				</p>
			</CardContent>
		</Card>
	);
}

function FuelCostCalc() {
	const [distance, setDistance] = useState("500");
	const [economy, setEconomy] = useState("15");
	const [price, setPrice] = useState("1.5");
	const { fuel, cost } = useMemo(() => {
		const d = Number(distance);
		const e = Number(economy);
		const p = Number(price);
		if (!Number.isFinite(d) || !Number.isFinite(e) || !Number.isFinite(p) || e <= 0) return { fuel: "", cost: "" };
		const used = d / e;
		return { fuel: used.toFixed(2), cost: (used * p).toFixed(2) };
	}, [distance, economy, price]);
	return (
		<Card className="">
			<CardHeader className="">
				<CardTitle className="flex items-center gap-2 text-lg">
					<Calculator className="h-5 w-5" />
					Trip fuel cost
				</CardTitle>
			</CardHeader>
			<CardContent className="grid gap-4 md:grid-cols-2">
				<Field id="fc-d" label="Distance (km)" value={distance} onChange={setDistance} type="number" />
				<Field id="fc-e" label="Fuel economy (km per litre)" value={economy} onChange={setEconomy} type="number" />
				<Field id="fc-p" label="Fuel price (per litre)" value={price} onChange={setPrice} type="number" />
				<Input readOnly className="bg-muted/40" value={`Fuel needed: ${fuel} L`} />
				<div className="md:col-span-2">
					<Field id="fc-c" label="Estimated trip cost" value={cost} onChange={() => {}} />
				</div>
			</CardContent>
		</Card>
	);
}

