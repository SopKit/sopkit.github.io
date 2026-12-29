"use client";

import React, { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Calculator, Check, Copy, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	ToolShell,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
	ToolField,
	ToolPrivacyNote,
} from "@/components/tools/shared/design-system";

/* Shared helpers ------------------------------------------------------- */

const inr = (n: number) =>
	"₹" + Math.round(n).toLocaleString("en-IN");
const num = (s: string, fallback = 0) => {
	const v = parseFloat(s.replace(/,/g, ""));
	return Number.isFinite(v) ? v : fallback;
};

const SELECT_CLASS =
	"h-11 min-h-11 w-full rounded-xl border border-border bg-background px-3 text-base sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40";

function ValidationNote({ children }: { children: React.ReactNode }) {
	return (
		<p role="alert" className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2.5 text-sm font-medium text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
			{children}
		</p>
	);
}

function CheckList({ checks }: { checks: { label: string; ok: boolean }[] }) {
	return (
		<div className="space-y-2" aria-live="polite">
			{checks.map((x) => (
				<div key={x.label} className="flex items-center gap-2 text-sm">
					<span aria-hidden="true" className={x.ok ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"}>
						{x.ok ? "✓" : "✗"}
					</span>
					<span className="text-muted-foreground">
						<span className="sr-only">{x.ok ? "Pass: " : "Fail: "}</span>
						{x.label}
					</span>
				</div>
			))}
		</div>
	);
}

function NumField(props: {
	label: string;
	value: string;
	onChange: (v: string) => void;
	hint?: string;
	error?: string;
	min?: number;
	max?: number;
	step?: string;
}) {
	return (
		<ToolField
			label={props.label}
			hint={props.hint}
			error={props.error}
			type="number"
			inputMode="decimal"
			min={props.min}
			max={props.max}
			step={props.step ?? "any"}
			value={props.value}
			onChange={(e) => props.onChange(e.target.value)}
		/>
	);
}

function ResultGrid({ items }: { items: { label: string; value: string; accent?: boolean }[] }) {
	return (
		<div
			aria-live="polite"
			className={`grid grid-cols-2 gap-3 sm:gap-4 text-center ${items.length === 4 ? "sm:grid-cols-4" : "sm:grid-cols-3"}`}
		>
			{items.map((it) => (
				<div key={it.label} className="flex flex-col p-4 rounded-xl bg-surface-muted/60 dark:bg-muted/30 border border-border">
					<div className="order-2 text-xs font-medium text-muted-foreground mt-1">{it.label}</div>
					<div className={`order-1 text-xl sm:text-3xl font-mono font-bold break-words ${it.accent ? "text-emerald-700 dark:text-emerald-300" : "text-foreground"}`}>
						{it.value}
					</div>
				</div>
			))}
		</div>
	);
}

function CopyButton({ text, label = "Copy result" }: { text: string; label?: string }) {
	const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
	return (
		<Button
			size="sm"
			variant="secondary"
			className="min-h-10 h-10 gap-1.5 px-3.5 text-sm rounded-xl"
			onClick={async () => {
				try {
					await navigator.clipboard.writeText(text);
					setState("copied");
				} catch {
					setState("failed");
				}
				setTimeout(() => setState("idle"), 2500);
			}}
		>
			{state === "copied" ? <Check className="h-4 w-4 text-emerald-700 dark:text-emerald-300" /> : <Copy className="h-4 w-4" />}
			<span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Copy failed — select and copy manually" : label}</span>
		</Button>
	);
}

function Layout({
	title,
	subtitle,
	children,
	side,
}: {
	title: string;
	subtitle: string;
	children: React.ReactNode;
	side: React.ReactNode;
}) {
	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain className="space-y-6">
					<ToolPanel className="space-y-5">
						<ToolSectionTitle icon={<Calculator className="h-4 w-4 text-primary" />} title={title} subtitle={subtitle} />
						{children}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide className="space-y-6">
					<ToolPanel className="space-y-3">
						<ToolSectionTitle title="How it works" />
						<div className="text-xs text-muted-foreground leading-relaxed space-y-2">{side}</div>
						<ToolPrivacyNote>Runs entirely in your browser. Nothing you type is uploaded.</ToolPrivacyNote>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}

/* 1. NPS Calculator ---------------------------------------------------- */

export function NpsCalculator() {
	const [monthly, setMonthly] = useState("5000");
	const [age, setAge] = useState("30");
	const [retireAge, setRetireAge] = useState("60");
	const [ret, setRet] = useState("10");
	const [annuityPct, setAnnuityPct] = useState("40");
	const [annuityRate, setAnnuityRate] = useState("7");
	const r = useMemo(() => {
		const years = Math.max(0, num(retireAge, 60) - num(age, 30));
		const months = years * 12;
		const i = num(ret, 10) / 100 / 12;
		const m = Math.max(0, num(monthly));
		const corpus = i > 0 ? m * ((Math.pow(1 + i, months) - 1) / i) * (1 + i) : m * months;
		const invested = m * months;
		const annuityCorpus = (corpus * Math.min(100, Math.max(40, num(annuityPct, 40)))) / 100;
		const lump = corpus - annuityCorpus;
		const pension = (annuityCorpus * (num(annuityRate, 7) / 100)) / 12;
		return { years, invested, corpus, gains: corpus - invested, lump, annuityCorpus, pension };
	}, [monthly, age, retireAge, ret, annuityPct, annuityRate]);
	return (
		<Layout
			title="NPS Retirement Corpus & Pension"
			subtitle="National Pension System: monthly contribution to age-60 corpus, lump sum and annuity pension"
			side={<p>NPS Tier-I matures at 60. At exit you may withdraw up to 60% as a tax-free lump sum and must put at least 40% into an annuity that pays a monthly pension. Returns are market-linked, not guaranteed — the 10% default is an illustration, change it to test conservative cases. Contributions also qualify for tax deduction under 80CCD within limits; check current rules before filing.</p>}
		>
			<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
				<NumField label="Monthly contribution (₹)" value={monthly} onChange={setMonthly} min={0} />
				<NumField label="Current age" value={age} onChange={setAge} min={18} max={70} />
				<NumField label="Retirement age" value={retireAge} onChange={setRetireAge} min={40} max={75} />
				<NumField label="Expected return (% / year)" value={ret} onChange={setRet} min={0} max={20} hint="Market-linked; try 8–11%" />
				<NumField
					label="Annuity share at exit (%)"
					value={annuityPct}
					onChange={setAnnuityPct}
					min={40}
					max={100}
					hint="Minimum 40% at age 60"
					error={
						annuityPct.trim() !== "" && num(annuityPct, 40) < 40
							? "NPS rules require at least 40% in an annuity at exit — calculated at 40%."
							: num(annuityPct, 40) > 100
								? "Annuity share cannot exceed 100% — calculated at 100%."
								: undefined
					}
				/>
				<NumField label="Annuity rate (% / year)" value={annuityRate} onChange={setAnnuityRate} min={0} max={15} />
			</div>
			{r.years <= 0 && (
				<ValidationNote>
					Retirement age must be greater than your current age — increase the retirement age or lower the current age to see a corpus.
				</ValidationNote>
			)}
			<ResultGrid items={[
				{ label: `Corpus at ${retireAge || 60} (${r.years} years)`, value: inr(r.corpus), accent: true },
				{ label: "You invest", value: inr(r.invested) },
				{ label: "Estimated gains", value: inr(r.gains) },
				{ label: "Tax-free lump sum", value: inr(r.lump) },
				{ label: "Annuity corpus", value: inr(r.annuityCorpus) },
				{ label: "Monthly pension (est.)", value: inr(r.pension) },
			]} />
			<CopyButton text={`NPS estimate: ${inr(num(monthly))}/month for ${r.years} years at ${ret}% → corpus ${inr(r.corpus)}, lump sum ${inr(r.lump)}, pension ≈ ${inr(r.pension)}/month. Calculated on SopKit.`} />
		</Layout>
	);
}

/* 2. Sukanya Samriddhi Yojana ------------------------------------------ */

export function SukanyaCalculator() {
	const [yearly, setYearly] = useState("150000");
	const [rate, setRate] = useState("8.2");
	const [startAge, setStartAge] = useState("5");
	const r = useMemo(() => {
		// SSY: deposits for 15 years, account matures 21 years after opening.
		const i = num(rate, 8.2) / 100;
		const dep = Math.min(150000, Math.max(0, num(yearly)));
		let bal = 0;
		for (let y = 1; y <= 21; y++) {
			if (y <= 15) bal += dep;
			bal *= 1 + i;
		}
		const invested = dep * 15;
		return { dep, invested, maturity: bal, interest: bal - invested, maturityAge: num(startAge, 5) + 21 };
	}, [yearly, rate, startAge]);
	return (
		<Layout
			title="Sukanya Samriddhi Yojana (SSY)"
			subtitle="Deposits for 15 years, maturity 21 years after opening — with the ₹1.5 lakh yearly cap applied"
			side={<p>SSY is for a girl child below 10. You deposit for 15 years (₹250 minimum, ₹1.5 lakh maximum per financial year); the account matures 21 years after opening, and interest is set by the government each quarter — update the rate field when it changes. Deposits qualify under 80C and maturity is tax-free under current rules.</p>}
		>
			<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
				<NumField
					label="Yearly deposit (₹)"
					value={yearly}
					onChange={setYearly}
					min={250}
					max={150000}
					hint="Capped at ₹1,50,000/year"
					error={
						num(yearly) > 150000
							? "SSY deposits are capped at ₹1,50,000 per year — calculated at the cap."
							: yearly.trim() !== "" && num(yearly) < 250
								? "SSY needs a minimum deposit of ₹250 per year."
								: undefined
					}
				/>
				<NumField label="Interest rate (% / year)" value={rate} onChange={setRate} min={0} max={15} hint="Government-set, changes quarterly" />
				<NumField
					label="Girl's age at opening"
					value={startAge}
					onChange={setStartAge}
					min={0}
					max={10}
					error={num(startAge, 5) > 10 ? "An SSY account can only be opened for a girl below 10 — this age is not eligible." : undefined}
				/>
			</div>
			<ResultGrid items={[
				{ label: `Maturity value (age ${r.maturityAge})`, value: inr(r.maturity), accent: true },
				{ label: "Total deposits (15 years)", value: inr(r.invested) },
				{ label: "Interest earned", value: inr(r.interest) },
			]} />
			<CopyButton text={`SSY estimate: ${inr(r.dep)}/year for 15 years at ${rate}% → maturity ${inr(r.maturity)} (deposits ${inr(r.invested)}, interest ${inr(r.interest)}). Calculated on SopKit.`} />
		</Layout>
	);
}

/* 3. Notice Period Calculator ------------------------------------------ */

export function NoticePeriodCalculator() {
	const [resignDate, setResignDate] = useState(() => new Date().toISOString().slice(0, 10));
	const [noticeDays, setNoticeDays] = useState("90");
	const [monthlySalary, setMonthlySalary] = useState("80000");
	const [servedDays, setServedDays] = useState("0");
	const r = useMemo(() => {
		const start = new Date(resignDate + "T00:00:00");
		if (Number.isNaN(start.getTime())) return null;
		const days = Math.max(0, Math.round(num(noticeDays, 90)));
		const last = new Date(start);
		last.setDate(last.getDate() + days - 1);
		const served = Math.min(days, Math.max(0, Math.round(num(servedDays))));
		const shortfall = days - served;
		const perDay = Math.max(0, num(monthlySalary)) / 30;
		const fmt = (d: Date) => d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
		return { last: fmt(last), days, shortfall, buyout: shortfall * perDay, perDay };
	}, [resignDate, noticeDays, monthlySalary, servedDays]);
	return (
		<Layout
			title="Notice Period & Buyout"
			subtitle="Last working day from your resignation date, plus the salary cost of an early exit"
			side={<p>Count the resignation day as day 1 — most Indian offer letters do; if yours counts from the next day, add one day. Buyout is usually charged on basic pay (sometimes gross) for the unserved days, so enter the component your HR uses. Earned leave adjustment and relieving-letter terms vary by company policy.</p>}
		>
			<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
				<ToolField label="Resignation date" type="date" value={resignDate} onChange={(e) => setResignDate(e.target.value)} />
				<NumField label="Notice period (days)" value={noticeDays} onChange={setNoticeDays} min={0} max={365} hint="Common: 30 / 60 / 90 days" />
				<NumField label="Monthly salary for buyout (₹)" value={monthlySalary} onChange={setMonthlySalary} min={0} hint="Basic or gross, per your policy" />
				<NumField label="Days you will serve" value={servedDays} onChange={setServedDays} min={0} hint="0 = full buyout; equal to notice = no buyout" />
			</div>
			{!r && <ValidationNote>Enter a valid resignation date to see your last working day and buyout.</ValidationNote>}
			{r && num(servedDays) > r.days && (
				<ValidationNote>Days you will serve exceeds the notice period — buyout is calculated as zero unserved days.</ValidationNote>
			)}
			{r && (
				<ResultGrid items={[
					{ label: "Last working day", value: r.last, accent: true },
					{ label: "Unserved days", value: String(r.shortfall) },
					{ label: "Buyout amount (est.)", value: inr(r.buyout) },
				]} />
			)}
			{r && <CopyButton text={`Notice period: resigning ${resignDate}, ${r.days} days → last working day ${r.last}. Buyout for ${r.shortfall} unserved days ≈ ${inr(r.buyout)}. Calculated on SopKit.`} />}
		</Layout>
	);
}

/* 4. Salary Hike Calculator -------------------------------------------- */

export function SalaryHikeCalculator() {
	const [current, setCurrent] = useState("1200000");
	const [hike, setHike] = useState("30");
	const [years, setYears] = useState("5");
	const r = useMemo(() => {
		const cur = Math.max(0, num(current));
		const h = num(hike) / 100;
		const next = cur * (1 + h);
		const yrs = Math.max(0, Math.min(40, Math.round(num(years, 5))));
		const projected = cur * Math.pow(1 + h, yrs);
		return { cur, next, monthlyGain: (next - cur) / 12, projected, yrs };
	}, [current, hike, years]);
	return (
		<Layout
			title="Salary Hike / Increment"
			subtitle="New CTC after a hike percentage — and what the same hike compounds to over years"
			side={<p>Enter annual CTC (or monthly, as long as you stay consistent — results follow your unit). The projection repeats the same hike every year, which shows why a 30% switch usually beats five years of 8% appraisals. Compare offers on in-hand pay too, using the Salary Calculator India tool.</p>}
		>
			<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
				<NumField label="Current CTC (₹ / year)" value={current} onChange={setCurrent} min={0} />
				<NumField label="Hike (%)" value={hike} onChange={setHike} min={-50} max={300} />
				<NumField label="Projection years" value={years} onChange={setYears} min={0} max={40} />
			</div>
			{num(years, 5) > 40 && <ValidationNote>Projection is capped at 40 years.</ValidationNote>}
			<ResultGrid items={[
				{ label: "New CTC", value: inr(r.next), accent: true },
				{ label: "Extra per month", value: inr(r.monthlyGain) },
				{ label: `After ${r.yrs} years at same hike`, value: inr(r.projected) },
			]} />
			<CopyButton text={`Salary hike: ${inr(r.cur)} + ${hike}% = ${inr(r.next)} (+${inr(r.monthlyGain)}/month). Calculated on SopKit.`} />
		</Layout>
	);
}

/* 5. Marks to Percentage ----------------------------------------------- */

export function MarksPercentageCalculator() {
	const [rows, setRows] = useState([
		{ name: "Subject 1", got: "86", max: "100" },
		{ name: "Subject 2", got: "74", max: "100" },
		{ name: "Subject 3", got: "92", max: "100" },
		{ name: "Subject 4", got: "68", max: "100" },
		{ name: "Subject 5", got: "81", max: "100" },
	]);
	const r = useMemo(() => {
		const got = rows.reduce((s, x) => s + Math.max(0, num(x.got)), 0);
		const max = rows.reduce((s, x) => s + Math.max(0, num(x.max)), 0);
		const pct = max > 0 ? (got / max) * 100 : 0;
		const division = pct >= 60 ? "First Division" : pct >= 45 ? "Second Division" : pct >= 33 ? "Third Division" : "Below passing";
		const invalid = rows
			.map((x, i) => ({ x, i }))
			.filter(({ x }) => (x.got.trim() !== "" && x.max.trim() !== "" && num(x.got) > num(x.max)) || num(x.max) <= 0)
			.map(({ x, i }) => x.name.trim() || `Subject ${i + 1}`);
		return { got, max, pct, division, invalid };
	}, [rows]);
	const update = (i: number, field: "name" | "got" | "max", v: string) =>
		setRows(rows.map((x, j) => (j === i ? { ...x, [field]: v } : x)));
	return (
		<Layout
			title="Marks to Percentage"
			subtitle="Add every subject — total, percentage and division for board, semester and entrance results"
			side={<p>Works for any mix of maximum marks (100, 80, 50, practicals). Division bands shown are the common Indian board convention — First ≥60%, Second ≥45%, Third ≥33% — your board or university may differ. For CGPA conversion use the CGPA tools instead.</p>}
		>
			<div className="space-y-3">
				{rows.map((row, i) => (
					<div key={i} className="grid grid-cols-[1fr_1fr_40px] sm:grid-cols-[1fr_90px_90px_40px] gap-2 items-end">
						<ToolField
							label={i === 0 ? "Subject" : `Subject ${i + 1}`}
							aria-label={`Subject ${i + 1} name`}
							className="col-span-3 sm:col-span-1"
							value={row.name}
							onChange={(e) => update(i, "name", e.target.value)}
						/>
						<ToolField
							label={i === 0 ? "Scored" : `Scored ${i + 1}`}
							aria-label={`Marks scored in ${row.name.trim() || `subject ${i + 1}`}`}
							aria-invalid={row.got.trim() !== "" && row.max.trim() !== "" && num(row.got) > num(row.max) ? true : undefined}
							type="number"
							inputMode="decimal"
							value={row.got}
							onChange={(e) => update(i, "got", e.target.value)}
						/>
						<ToolField
							label={i === 0 ? "Out of" : `Out of ${i + 1}`}
							aria-label={`Maximum marks for ${row.name.trim() || `subject ${i + 1}`}`}
							type="number"
							inputMode="decimal"
							value={row.max}
							onChange={(e) => update(i, "max", e.target.value)}
						/>
						<Button size="icon" variant="ghost" aria-label={`Remove ${row.name.trim() || `subject ${i + 1}`}`} className="h-10 w-10 min-h-10" disabled={rows.length <= 1} onClick={() => setRows(rows.filter((_, j) => j !== i))}>
							<Trash2 className="h-4 w-4" />
						</Button>
					</div>
				))}
				<Button size="sm" variant="secondary" className="min-h-10 gap-1.5 rounded-xl px-3.5" onClick={() => setRows([...rows, { name: `Subject ${rows.length + 1}`, got: "", max: "100" }])}>
					<Plus className="h-4 w-4" /> Add subject
				</Button>
			</div>
			{r.invalid.length > 0 && (
				<ValidationNote>
					Check {r.invalid.join(", ")}: scored marks cannot exceed the maximum, and the maximum must be above zero. The percentage below includes the values as entered.
				</ValidationNote>
			)}
			<ResultGrid items={[
				{ label: "Percentage", value: r.pct.toFixed(2) + "%", accent: true },
				{ label: "Total marks", value: `${r.got} / ${r.max}` },
				{ label: "Division (typical)", value: r.division },
			]} />
			<CopyButton text={`Result: ${r.got}/${r.max} = ${r.pct.toFixed(2)}% (${r.division}). Calculated on SopKit.`} />
		</Layout>
	);
}

/* 6. IFSC Code Validator ----------------------------------------------- */

export function IfscValidator() {
	const [code, setCode] = useState("");
	const r = useMemo(() => {
		const c = code.trim().toUpperCase();
		const checks = [
			{ label: "Exactly 11 characters", ok: c.length === 11 },
			{ label: "First 4 are letters (bank code)", ok: /^[A-Z]{4}/.test(c) },
			{ label: "5th character is 0 (reserved)", ok: c[4] === "0" },
			{ label: "Last 6 are alphanumeric (branch code)", ok: /^[A-Z0-9]{6}$/.test(c.slice(5)) },
		];
		return { c, checks, valid: checks.every((x) => x.ok), bank: c.slice(0, 4), branch: c.slice(5) };
	}, [code]);
	return (
		<Layout
			title="IFSC Code Validator"
			subtitle="Check the 11-character IFSC format and split it into bank and branch codes before a NEFT/RTGS/IMPS transfer"
			side={<p>An IFSC is 11 characters: 4-letter bank code, a reserved 0, then a 6-character branch code. This tool validates the format locally — it cannot confirm the branch exists, so always match the code printed on the cheque book or bank statement before sending money.</p>}
		>
			<ToolField label="IFSC code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} hint="Example: SBIN0123456, HDFC0001234, ICIC0000456" placeholder="Enter an IFSC code" maxLength={11} />
			{code.trim() === "" ? (
				<p className="text-sm text-muted-foreground">Enter your IFSC code above to check its format — nothing is pre-filled or pre-validated.</p>
			) : (
				<CheckList checks={r.checks} />
			)}
			<ResultGrid items={[
				{ label: "Format", value: code.trim() === "" ? "Not checked" : r.valid ? "Valid ✓" : "Invalid ✗", accent: code.trim() !== "" && r.valid },
				{ label: "Bank code", value: r.bank || "—" },
				{ label: "Branch code", value: r.branch || "—" },
			]} />
		</Layout>
	);
}

/* 7. UPI ID Validator --------------------------------------------------- */

export function UpiValidator() {
	const [vpa, setVpa] = useState("");
	const [amount, setAmount] = useState("");
	const r = useMemo(() => {
		const v = vpa.trim().toLowerCase();
		const [handle, bank, ...rest] = v.split("@");
		const checks = [
			{ label: "Contains exactly one @", ok: v.split("@").length === 2 },
			{ label: "Handle uses letters, digits, dot, hyphen or underscore", ok: /^[a-z0-9.\-_]{2,}$/.test(handle || "") },
			{ label: "Bank/PSP suffix present (okhdfcbank, ybl, paytm…)", ok: /^[a-z][a-z0-9]{1,}$/.test(bank || "") && rest.length === 0 },
			{ label: "No spaces", ok: !/\s/.test(v) },
		];
		const amt = num(amount);
		const link = checks.every((x) => x.ok)
			? `upi://pay?pa=${encodeURIComponent(v)}${amt > 0 ? `&am=${amt.toFixed(2)}&cu=INR` : ""}`
			: "";
		return { v, handle, bank, checks, valid: checks.every((x) => x.ok), link };
	}, [vpa, amount]);
	return (
		<Layout
			title="UPI ID (VPA) Validator & Pay Link"
			subtitle="Validate a UPI ID format and build a upi://pay link you can share or turn into a QR code"
			side={<p>A UPI ID (VPA) looks like handle@bank. This checks the format locally and builds a standard upi://pay link — it cannot verify the account exists or fetch the account holder name, so confirm the name shown in your UPI app before paying anyone new.</p>}
		>
			<ToolField label="UPI ID" value={vpa} onChange={(e) => setVpa(e.target.value)} hint="Example: 9876543210@paytm, name@okicici, shop@ybl" placeholder="Enter a UPI ID" />
			<NumField label="Amount (₹, optional)" value={amount} onChange={setAmount} min={0} />
			{vpa.trim() === "" ? (
				<p className="text-sm text-muted-foreground">Enter a UPI ID above to check its format — nothing is pre-filled or pre-validated.</p>
			) : (
				<CheckList checks={r.checks} />
			)}
			<ResultGrid items={[
				{ label: "Format", value: vpa.trim() === "" ? "Not checked" : r.valid ? "Valid ✓" : "Invalid ✗", accent: vpa.trim() !== "" && r.valid },
				{ label: "Handle", value: r.handle || "—" },
				{ label: "Bank / PSP", value: r.bank || "—" },
			]} />
			{r.link && (
				<div className="flex flex-wrap items-center gap-3">
					<code className="text-xs break-all bg-surface-muted/60 dark:bg-muted/30 border border-border rounded-xl px-3 py-2">{r.link}</code>
					<CopyButton text={r.link} label="Copy pay link" />
				</div>
			)}
		</Layout>
	);
}

/* 8. Indian Number Formatter ------------------------------------------- */

export function IndianNumberFormatter() {
	const [value, setValue] = useState("12345678");
	const r = useMemo(() => {
		const n = num(value);
		const indian = n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
		const western = n.toLocaleString("en-US", { maximumFractionDigits: 2 });
		const compact =
			Math.abs(n) >= 1e7 ? (n / 1e7).toFixed(2) + " crore" :
			Math.abs(n) >= 1e5 ? (n / 1e5).toFixed(2) + " lakh" :
			Math.abs(n) >= 1e3 ? (n / 1e3).toFixed(2) + " thousand" : String(n);
		return { indian, western, compact };
	}, [value]);
	return (
		<Layout
			title="Indian Number Formatter (Lakh / Crore)"
			subtitle="Group digits the Indian way — 1,23,45,678 — and read the lakh/crore shorthand instantly"
			side={<p>Indian grouping puts the first comma after three digits, then every two: thousand, lakh, crore. Western grouping is every three. Paste any amount from a salary slip, invoice or news report to see both, plus the spoken shorthand.</p>}
		>
			<NumField label="Number" value={value} onChange={setValue} hint="Try 100000, 2500000, 10000000" error={value.trim() === "" ? "Enter a number to format." : undefined} />
			<ResultGrid items={[
				{ label: "Indian format", value: r.indian, accent: true },
				{ label: "Shorthand", value: r.compact },
				{ label: "Western format", value: r.western },
			]} />
			<CopyButton text={r.indian} label="Copy Indian format" />
		</Layout>
	);
}

/* 9. Data Size Converter ------------------------------------------------ */

export function DataSizeConverter() {
	const [value, setValue] = useState("1.5");
	const [unit, setUnit] = useState("GB");
	const [speed, setSpeed] = useState("100");
	const units: Record<string, number> = { B: 1, KB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12, KiB: 1024, MiB: 1024 ** 2, GiB: 1024 ** 3, TiB: 1024 ** 4 };
	const r = useMemo(() => {
		const bytes = Math.max(0, num(value)) * (units[unit] || 1);
		const mbps = Math.max(0, num(speed));
		const seconds = mbps > 0 ? (bytes * 8) / (mbps * 1e6) : 0;
		const fmtTime = mbps <= 0 ? "Enter a speed" : seconds >= 3600 ? (seconds / 3600).toFixed(2) + " hours" : seconds >= 60 ? (seconds / 60).toFixed(1) + " minutes" : seconds.toFixed(1) + " seconds";
		return {
			bytes,
			kb: bytes / 1e3, mb: bytes / 1e6, gb: bytes / 1e9,
			mib: bytes / 1024 ** 2, gib: bytes / 1024 ** 3,
			bits: bytes * 8, fmtTime,
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [value, unit, speed]);
	return (
		<Layout
			title="Data Size Converter & Download Time"
			subtitle="Bytes, KB, MB, GB and binary KiB/MiB/GiB — plus how long the download takes at your speed"
			side={<p>Storage makers use decimal units (1 GB = 1000 MB); operating systems often report binary units (1 GiB = 1024 MiB), which is why a 500 GB drive shows about 465 GiB. Download time uses megabits per second, the unit broadband plans are sold in.</p>}
		>
			<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
				<NumField label="Size" value={value} onChange={setValue} min={0} />
				<ToolField label="Unit">
					<select className={SELECT_CLASS} value={unit} onChange={(e) => setUnit(e.target.value)}>
						{Object.keys(units).map((u) => <option key={u} value={u}>{u}</option>)}
					</select>
				</ToolField>
				<NumField
					label="Internet speed (Mbps)"
					value={speed}
					onChange={setSpeed}
					min={0}
					error={speed.trim() === "" || num(speed) <= 0 ? "Enter a speed above 0 Mbps to estimate download time." : undefined}
				/>
			</div>
			<ResultGrid items={[
				{ label: "Megabytes (MB)", value: r.mb.toLocaleString("en-IN", { maximumFractionDigits: 2 }), accent: true },
				{ label: "Gigabytes (GB)", value: r.gb.toLocaleString("en-IN", { maximumFractionDigits: 3 }) },
				{ label: "Gibibytes (GiB)", value: r.gib.toLocaleString("en-IN", { maximumFractionDigits: 3 }) },
				{ label: "Kilobytes (KB)", value: r.kb.toLocaleString("en-IN", { maximumFractionDigits: 1 }) },
				{ label: "Bytes", value: Math.round(r.bytes).toLocaleString("en-IN") },
				{ label: "Download time", value: r.fmtTime },
			]} />
		</Layout>
	);
}

/* 10. Paper Size Converter ---------------------------------------------- */

const PAPER: Record<string, [number, number]> = {
	A0: [841, 1189], A1: [594, 841], A2: [420, 594], A3: [297, 420], A4: [210, 297],
	A5: [148, 210], A6: [105, 148], A7: [74, 105], Letter: [216, 279], Legal: [216, 356], Tabloid: [279, 432],
};

export function PaperSizeConverter() {
	const [paper, setPaper] = useState("A4");
	const [dpi, setDpi] = useState("300");
	const [landscape, setLandscape] = useState(false);
	const r = useMemo(() => {
		const [w, h] = PAPER[paper] || PAPER.A4;
		const [W, H] = landscape ? [h, w] : [w, h];
		const d = Math.max(1, num(dpi, 300));
		const aspect = W <= H ? `1 : ${(H / W).toFixed(3)}` : `${(W / H).toFixed(3)} : 1`;
		return {
			aspect,
			mm: `${W} × ${H} mm`,
			cm: `${(W / 10).toFixed(1)} × ${(H / 10).toFixed(1)} cm`,
			inch: `${(W / 25.4).toFixed(2)} × ${(H / 25.4).toFixed(2)} in`,
			px: `${Math.round((W / 25.4) * d)} × ${Math.round((H / 25.4) * d)} px`,
		};
	}, [paper, dpi, landscape]);
	return (
		<Layout
			title="Paper Size Converter (A4, A3, Letter…)"
			subtitle="Exact mm, cm, inch and pixel dimensions at any DPI for print, posters and form uploads"
			side={<p>Pixel size depends on DPI: a design at 300 DPI prints sharp, 150 DPI suits large posters, 72–96 DPI is screen-only. Exam and government forms usually want A4 at 200–300 DPI. Toggle landscape to swap width and height.</p>}
		>
			<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
				<ToolField label="Paper size">
					<select className={SELECT_CLASS} value={paper} onChange={(e) => setPaper(e.target.value)}>
						{Object.keys(PAPER).map((p) => <option key={p} value={p}>{p}</option>)}
					</select>
				</ToolField>
				<NumField label="DPI" value={dpi} onChange={setDpi} min={1} max={1200} hint="300 = print, 150 = poster, 96 = screen" error={dpi.trim() === "" || num(dpi, 300) < 1 ? "Enter a DPI of at least 1 — calculated at 300 DPI." : undefined} />
				<ToolField label="Orientation">
					<Button variant="secondary" aria-pressed={landscape} className="h-11 min-h-11 w-full rounded-xl" onClick={() => setLandscape(!landscape)}>
						{landscape ? "Landscape" : "Portrait"} — tap to switch
					</Button>
				</ToolField>
			</div>
			<ResultGrid items={[
				{ label: "Pixels", value: r.px, accent: true },
				{ label: "Millimetres", value: r.mm },
				{ label: "Inches", value: r.inch },
				{ label: "Centimetres", value: r.cm },
				{ label: `Aspect ratio (${paper})`, value: r.aspect },
				{ label: "At 300 DPI", value: `${Math.round(((landscape ? PAPER[paper][1] : PAPER[paper][0]) / 25.4) * 300)} × ${Math.round(((landscape ? PAPER[paper][0] : PAPER[paper][1]) / 25.4) * 300)} px` },
			]} />
			<CopyButton text={`${paper} ${landscape ? "landscape" : "portrait"}: ${r.mm} = ${r.inch} = ${r.px} at ${dpi} DPI. Calculated on SopKit.`} />
		</Layout>
	);
}

/* 11. .env File Converter ----------------------------------------------- */

export function EnvFileConverter() {
	const [input, setInput] = useState("# App config\nDATABASE_URL=postgres://localhost:5432/app\nAPI_KEY=\"your-api-key-here\"\nDEBUG=true\nPORT=3000\n# comment\nexport NODE_ENV=production");
	const r = useMemo(() => {
		const entries: [string, string][] = [];
		const errors: string[] = [];
		input.split(/\r?\n/).forEach((line, idx) => {
			const t = line.trim();
			if (!t || t.startsWith("#")) return;
			const m = t.replace(/^export\s+/, "").match(/^([A-Za-z_][A-Za-z0-9_.-]*)\s*=\s*(.*)$/);
			if (!m) { errors.push(`Line ${idx + 1}: not KEY=value`); return; }
			let v = m[2].trim();
			if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
			else v = v.replace(/\s+#.*$/, "");
			entries.push([m[1], v]);
		});
		const obj = Object.fromEntries(entries);
		const json = JSON.stringify(obj, null, 2);
		// Single-quote for POSIX shells: $ ` " and \ stay literal inside '…';
		// an embedded ' is closed, escaped and reopened ('\'').
		const shellQuote = (v: string) => `'${v.replace(/'/g, `'\\''`)}'`;
		const docker = entries.map(([k, v]) => `-e ${k}=${shellQuote(v)}`).join(" \\\n  ");
		const compose = "environment:\n" + entries.map(([k, v]) => `  ${k}: ${JSON.stringify(v)}`).join("\n");
		const k8s = entries.map(([k, v]) => `- name: ${k}\n  value: ${JSON.stringify(v)}`).join("\n");
		const shell = entries.map(([k, v]) => `export ${k}=${shellQuote(v)}`).join("\n");
		return { entries, errors, json, docker, compose, k8s, shell };
	}, [input]);
	const [tab, setTab] = useState<"json" | "docker" | "compose" | "k8s" | "shell">("json");
	const out = r[tab];
	return (
		<Layout
			title=".env File Converter"
			subtitle="Parse a .env file into JSON, Docker -e flags, Compose, Kubernetes env and shell exports — locally"
			side={<p>Your .env contains secrets, so this runs 100% in your browser and never uploads. Quotes, export prefixes and inline comments are handled. Review converted output before committing — real secrets belong in a secret manager, not git.</p>}
		>
			<ToolField label="Paste .env contents">
				<textarea className="w-full min-h-40 rounded-xl border border-border bg-background px-3 py-2 font-mono text-base sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40" value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} />
			</ToolField>
			<div className="flex flex-wrap gap-2">
				{(["json", "docker", "compose", "k8s", "shell"] as const).map((t) => (
					<Button key={t} size="sm" aria-pressed={tab === t} variant={tab === t ? "default" : "secondary"} className="min-h-10 rounded-full px-3.5" onClick={() => setTab(t)}>
						{t === "k8s" ? "Kubernetes" : t === "compose" ? "Docker Compose" : t.toUpperCase()}
					</Button>
				))}
			</div>
			<p aria-live="polite" className="text-sm text-muted-foreground">
				{r.entries.length} variable{r.entries.length === 1 ? "" : "s"} parsed
				{r.entries.length === 0 && r.errors.length === 0 ? " — paste KEY=value lines above to convert them." : ""}
			</p>
			{r.errors.length > 0 && <ValidationNote>{r.errors.join("; ")}</ValidationNote>}
			<pre className="whitespace-pre-wrap break-all rounded-xl border border-border bg-surface-muted/60 dark:bg-muted/30 p-4 font-mono text-xs max-h-80 overflow-auto">{out}</pre>
			<CopyButton text={out} label="Copy converted output" />
		</Layout>
	);
}

/* 12. Snowflake ID Decoder ---------------------------------------------- */

const noopSubscribe = () => () => {};

export function SnowflakeDecoder() {
	const [id, setId] = useState("175928847299117063");
	const [epoch, setEpoch] = useState("discord");
	// The static HTML is built in another timezone, so local time waits for the browser.
	const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
	const epochs: Record<string, number> = {
		discord: 1420070400000,
		twitter: 1288834974657,
		unix: 0,
	};
	const r = useMemo(() => {
		const trimmed = id.trim();
		if (!/^\d+$/.test(trimmed)) {
			return { ok: false, date: "—", iso: "—", worker: 0, process: 0, increment: 0 };
		}
		try {
			const n = BigInt(trimmed);
			const ts = Number(n >> 22n) + (epochs[epoch] ?? 0);
			const worker = Number((n >> 17n) & 31n);
			const process = Number((n >> 12n) & 31n);
			const increment = Number(n & 4095n);
			const date = new Date(ts);
			if (Number.isNaN(date.getTime())) throw new Error("timestamp out of range");
			return { ok: true, date: date.toLocaleString("en-IN"), iso: date.toISOString(), worker, process, increment };
		} catch {
			return { ok: false, date: "—", iso: "—", worker: 0, process: 0, increment: 0 };
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [id, epoch]);
	return (
		<Layout
			title="Snowflake ID Decoder"
			subtitle="Extract the exact creation timestamp, worker and process from Discord and Twitter snowflake IDs"
			side={<p>Snowflake IDs pack a millisecond timestamp in the top bits, then worker, process and a sequence number. Discord uses a 2015 epoch, Twitter/X a 2010 epoch — pick the right one or the date shifts by years. Useful for dating messages, accounts and posts from their IDs alone.</p>}
		>
			<ToolField
				label="Snowflake ID"
				value={id}
				onChange={(e) => setId(e.target.value)}
				hint="Right-click a Discord message (Developer Mode) → Copy Message ID"
				placeholder="Enter a snowflake ID"
				error={
					id.trim() === ""
						? "Enter a snowflake ID to decode it."
						: !/^\d+$/.test(id.trim())
							? "Snowflake IDs contain digits only — remove any other characters."
							: !r.ok
								? "That ID does not decode to a valid date for this epoch."
								: undefined
				}
			/>
			<ToolField label="Epoch">
				<select className={SELECT_CLASS} value={epoch} onChange={(e) => setEpoch(e.target.value)}>
					<option value="discord">Discord (2015-01-01)</option>
					<option value="twitter">Twitter / X (2010-11-04)</option>
					<option value="unix">Unix epoch (custom)</option>
				</select>
			</ToolField>
			<ResultGrid items={[
				{ label: "Created (your timezone)", value: r.ok ? (hydrated ? r.date : "—") : "Invalid ID", accent: r.ok },
				{ label: "ISO timestamp (UTC)", value: r.iso },
				{ label: "Worker / Process / Seq", value: r.ok ? `${r.worker} / ${r.process} / ${r.increment}` : "—" },
			]} />
		</Layout>
	);
}

/* 13. Typing Speed Test -------------------------------------------------- */

const TYPING_TEXTS = [
	"the quick brown fox jumps over the lazy dog while the sun rises over the quiet village and birds begin their morning songs",
	"practice makes progress and every small step you take today builds the skill you will rely on tomorrow without thinking twice",
	"india is a land of many languages festivals and ideas where students in every city dream big and work hard to reach their goals",
];

export function TypingSpeedTest() {
	const [textIdx, setTextIdx] = useState(0);
	const [typed, setTyped] = useState("");
	const [startedAt, setStartedAt] = useState<number | null>(null);
	const [finished, setFinished] = useState<{ netWpm: number; grossWpm: number; accuracy: number; seconds: number } | null>(null);
	const [pasteBlocked, setPasteBlocked] = useState(false);
	const target = TYPING_TEXTS[textIdx];
	const inputRef = useRef<HTMLTextAreaElement>(null);

	const reset = (next?: number) => {
		setTyped("");
		setStartedAt(null);
		setFinished(null);
		setPasteBlocked(false);
		if (next !== undefined) setTextIdx(next);
		setTimeout(() => inputRef.current?.focus(), 50);
	};

	const onType = (raw: string) => {
		if (finished) return;
		const v = raw.slice(0, target.length);
		const start = startedAt ?? (v.length > 0 ? Date.now() : null);
		if (startedAt === null && start !== null) setStartedAt(start);
		setTyped(v);
		if (v.length >= target.length && start !== null) {
			const seconds = Math.max(1, (Date.now() - start) / 1000);
			let correct = 0;
			for (let i = 0; i < target.length; i++) if (v[i] === target[i]) correct++;
			// Standard WPM: 5 characters = 1 word. Net counts only correct
			// characters; gross counts everything typed.
			setFinished({
				netWpm: Math.round(correct / 5 / (seconds / 60)),
				grossWpm: Math.round(target.length / 5 / (seconds / 60)),
				accuracy: Math.round((correct / target.length) * 100),
				seconds: Math.round(seconds),
			});
		}
	};

	return (
		<Layout
			title="Typing Speed Test (WPM)"
			subtitle="Type the paragraph exactly — speed in words per minute and accuracy are measured live"
			side={<p>Timer starts on your first keystroke and stops when the paragraph is complete. 40 WPM is a solid everyday speed, 60+ is fast, 80+ is professional. Accuracy matters more than raw speed for exams and data-entry tests — aim for 95%+ first.</p>}
		>
			<p
				aria-label={`Typing text: ${target}`}
				className="rounded-xl border border-border bg-surface-muted/60 dark:bg-muted/30 p-4 font-mono text-base leading-relaxed select-none"
			>
				<span aria-hidden="true">
					{target.split("").map((ch, i) => {
						const t = typed[i];
						const cls = t === undefined ? "text-muted-foreground" : t === ch ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300 bg-rose-500/10";
						return <span key={i} className={cls}>{ch}</span>;
					})}
				</span>
			</p>
			<div className="space-y-1.5">
				<label htmlFor="typing-speed-input" className="text-sm font-medium text-foreground">
					Type the paragraph above
				</label>
				<textarea
					id="typing-speed-input"
					ref={inputRef}
					aria-describedby="typing-speed-progress"
					className="w-full min-h-24 rounded-xl border border-border bg-background px-3 py-2 font-mono text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
					placeholder="Start typing here…"
					value={typed}
					onChange={(e) => onType(e.target.value)}
					onPaste={(e) => {
						e.preventDefault();
						setPasteBlocked(true);
					}}
					spellCheck={false}
					autoCapitalize="off"
					autoCorrect="off"
				/>
				<p id="typing-speed-progress" className="text-xs text-muted-foreground">
					{typed.length} of {target.length} characters typed. Pasting is disabled so the score measures typing.
				</p>
			</div>
			{pasteBlocked && !finished && (
				<ValidationNote>Pasting is disabled in the typing test — type the paragraph to get a real score.</ValidationNote>
			)}
			{finished && (
				<ResultGrid items={[
					{ label: "Net speed (correct chars)", value: `${finished.netWpm} WPM`, accent: true },
					{ label: "Gross speed (all chars)", value: `${finished.grossWpm} WPM` },
					{ label: "Accuracy", value: `${finished.accuracy}%` },
					{ label: "Time", value: `${finished.seconds}s` },
				]} />
			)}
			<div className="flex gap-2">
				<Button size="sm" variant="secondary" className="min-h-10 rounded-xl px-3.5" onClick={() => reset()}>Retry same text</Button>
				<Button size="sm" variant="secondary" className="min-h-10 rounded-xl px-3.5" onClick={() => reset((textIdx + 1) % TYPING_TEXTS.length)}>Next paragraph</Button>
			</div>
		</Layout>
	);
}

/* 14. Quotation Generator ----------------------------------------------- */

export function QuotationGenerator() {
	const [business, setBusiness] = useState("Your Business");
	const [client, setClient] = useState("Client Name");
	const [gstPct, setGstPct] = useState("18");
	const [items, setItems] = useState([
		{ desc: "Website design & development", qty: "1", rate: "25000" },
		{ desc: "Hosting & maintenance (1 year)", qty: "1", rate: "6000" },
	]);
	const r = useMemo(() => {
		const subtotal = items.reduce((s, x) => s + Math.max(0, num(x.qty)) * Math.max(0, num(x.rate)), 0);
		const gst = (subtotal * Math.max(0, num(gstPct))) / 100;
		return { subtotal, gst, total: subtotal + gst };
	}, [items, gstPct]);
	const quoteText = useMemo(() => {
		const lines = items.map((x, i) => `${i + 1}. ${x.desc} — ${x.qty} × ${inr(num(x.rate))} = ${inr(num(x.qty) * num(x.rate))}`);
		return `QUOTATION\nFrom: ${business}\nTo: ${client}\nDate: ${new Date().toLocaleDateString("en-IN")}\n\n${lines.join("\n")}\n\nSubtotal: ${inr(r.subtotal)}\nGST (${gstPct}%): ${inr(r.gst)}\nTotal: ${inr(r.total)}\n\nValid for 15 days. Generated with SopKit.`;
	}, [business, client, items, gstPct, r]);
	const update = (i: number, field: "desc" | "qty" | "rate", v: string) =>
		setItems(items.map((x, j) => (j === i ? { ...x, [field]: v } : x)));
	return (
		<Layout
			title="Quotation / Estimate Generator"
			subtitle="Itemised quote with GST breakup — copy it into WhatsApp, email or your invoice"
			side={<p>Add line items with quantity and rate; GST is applied on the subtotal. Set GST to 0 for a plain estimate. This creates a quotation, not a tax invoice — for billing, use the GST invoice generator with your GSTIN and invoice number.</p>}
		>
			<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
				<ToolField label="Your business" value={business} onChange={(e) => setBusiness(e.target.value)} />
				<ToolField label="Client" value={client} onChange={(e) => setClient(e.target.value)} />
				<NumField label="GST (%)" value={gstPct} onChange={setGstPct} min={0} max={28} />
			</div>
			<div className="space-y-3">
				{items.map((row, i) => (
					<div key={i} className="grid grid-cols-[1fr_1fr_40px] sm:grid-cols-[1fr_70px_110px_40px] gap-2 items-end">
						<ToolField
							label={i === 0 ? "Item / service" : `Item ${i + 1}`}
							aria-label={`Item ${i + 1} description`}
							className="col-span-3 sm:col-span-1"
							value={row.desc}
							onChange={(e) => update(i, "desc", e.target.value)}
						/>
						<ToolField
							label={i === 0 ? "Qty" : `Qty ${i + 1}`}
							aria-label={`Quantity for ${row.desc.trim() || `item ${i + 1}`}`}
							type="number"
							inputMode="decimal"
							value={row.qty}
							onChange={(e) => update(i, "qty", e.target.value)}
						/>
						<ToolField
							label={i === 0 ? "Rate (₹)" : `Rate ${i + 1} (₹)`}
							aria-label={`Rate in rupees for ${row.desc.trim() || `item ${i + 1}`}`}
							type="number"
							inputMode="decimal"
							value={row.rate}
							onChange={(e) => update(i, "rate", e.target.value)}
						/>
						<Button size="icon" variant="ghost" aria-label={`Remove ${row.desc.trim() || `item ${i + 1}`}`} className="h-10 w-10 min-h-10" disabled={items.length <= 1} onClick={() => setItems(items.filter((_, j) => j !== i))}>
							<Trash2 className="h-4 w-4" />
						</Button>
					</div>
				))}
				<Button size="sm" variant="secondary" className="min-h-10 gap-1.5 rounded-xl px-3.5" onClick={() => setItems([...items, { desc: "", qty: "1", rate: "" }])}>
					<Plus className="h-4 w-4" /> Add item
				</Button>
			</div>
			{(items.some((x) => num(x.qty) < 0 || num(x.rate) < 0) || num(gstPct) > 28 || num(gstPct) < 0) && (
				<ValidationNote>Quantity, rate and GST cannot be negative, and GST above 28% is unusual — check the values; totals treat negatives as zero.</ValidationNote>
			)}
			<ResultGrid items={[
				{ label: "Total (incl. GST)", value: inr(r.total), accent: true },
				{ label: "Subtotal", value: inr(r.subtotal) },
				{ label: `GST (${gstPct}%)`, value: inr(r.gst) },
			]} />
			<pre className="whitespace-pre-wrap break-words rounded-xl border border-border bg-surface-muted/60 dark:bg-muted/30 p-4 font-mono text-xs">{quoteText}</pre>
			<CopyButton text={quoteText} label="Copy quotation" />
		</Layout>
	);
}
