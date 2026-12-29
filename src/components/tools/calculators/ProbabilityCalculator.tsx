"use client";

import { useMemo, useState } from "react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolField, ToolModeTabs } from "@/components/tools/shared/design-system";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MAX_TRIALS, binomial, decimalProbability, gcd, oneIn, parseCount, parseProbability, percentText, twoEvents, type Relation } from "@/lib/calculators/probability";

type Mode = "single" | "two" | "trials";
type Target = "atLeast" | "exactly" | "atMost";

interface Row {
	label: string;
	p: number;
}
interface Result {
	headline: string;
	p: number;
	lines: string[];
	rows: Row[];
}

const CHANCE_HELP = "Enter a chance between 0 and 1, such as 0.25, 25% or 1/4.";
const TARGETS: Record<Target, string> = { atLeast: "At least this many", exactly: "Exactly this many", atMost: "At most this many" };
const count = (n: number) => n.toLocaleString("en-US");
const short = (n: number) => String(Number(n.toPrecision(6)));

export default function ProbabilityCalculator() {
	const [mode, setMode] = useState<Mode>("single");
	const [favourable, setFavourable] = useState("4");
	const [total, setTotal] = useState("52");
	const [a, setA] = useState("1/2");
	const [b, setB] = useState("1/6");
	const [relation, setRelation] = useState<Relation>("independent");
	const [p, setP] = useState("1/6");
	const [n, setN] = useState("4");
	const [k, setK] = useState("1");
	const [target, setTarget] = useState<Target>("atLeast");

	const { result, error } = useMemo((): { result: Result | null; error: string } => {
		const problem = (message: string) => ({ result: null, error: message });
		if (mode === "single") {
			const [f, t] = [parseCount(favourable), parseCount(total)];
			if (f === null || t === null) return problem("Enter both counts as whole numbers from 0 up.");
			if (t === 0) return problem("There must be at least one possible outcome.");
			if (f > t) return problem("The outcomes you want cannot outnumber all possible outcomes.");
			const chance = f / t;
			const common = gcd(f, t);
			const odds = gcd(f, t - f) || 1;
			return {
				error: "",
				result: {
					headline: "Chance of the event",
					p: chance,
					lines: [
						`Fraction: ${count(f / common)}/${count(t / common)}`,
						...(f > 0 && f < t ? [`Odds in favour: ${count(f / odds)} to ${count((t - f) / odds)}`, `Odds against: ${count((t - f) / odds)} to ${count(f / odds)}`] : []),
					],
					rows: [
						{ label: "It happens", p: chance },
						{ label: "It does not happen", p: (t - f) / t },
					],
				},
			};
		}
		if (mode === "two") {
			const [pa, pb] = [parseProbability(a), parseProbability(b)];
			if (pa === null || pb === null) return problem(CHANCE_HELP);
			if (relation === "exclusive" && pa + pb > 1 + 1e-12) return problem("Two events that cannot happen together cannot have chances adding to more than 1. Check the numbers or choose independent events.");
			const r = twoEvents(pa, pb, relation);
			return {
				error: "",
				result: {
					headline: "Chance that A or B happens",
					p: r.either,
					lines: relation === "independent" ? ["A and B = P(A) × P(B)", "A or B = P(A) + P(B) − P(A and B)"] : ["A and B = 0, because they exclude each other", "A or B = P(A) + P(B)"],
					rows: [
						{ label: "Both A and B", p: r.both },
						{ label: "A or B, or both", p: r.either },
						{ label: "Exactly one of them", p: r.exactlyOne },
						{ label: "Only A", p: r.onlyA },
						{ label: "Only B", p: r.onlyB },
						{ label: "Neither", p: r.neither },
					],
				},
			};
		}
		const chance = parseProbability(p);
		const [trials, wanted] = [parseCount(n), parseCount(k)];
		if (chance === null) return problem(CHANCE_HELP);
		if (trials === null || trials < 1 || trials > MAX_TRIALS) return problem(`Enter a number of tries from 1 to ${count(MAX_TRIALS)}.`);
		if (wanted === null) return problem("Enter the number of successes as a whole number from 0 up.");
		if (wanted > trials) return problem("There cannot be more successes than tries.");
		const r = binomial(trials, wanted, chance);
		return {
			error: "",
			result: {
				headline: `${TARGETS[target].replace("this many", count(wanted))} in ${count(trials)} ${trials === 1 ? "try" : "tries"}`,
				p: r[target],
				lines: [`Expected number of successes: ${short(r.mean)}`, `Standard deviation: ${short(r.deviation)}`],
				rows: [
					{ label: `Exactly ${count(wanted)}`, p: r.exactly },
					{ label: `${count(wanted)} or more`, p: r.atLeast },
					{ label: `${count(wanted)} or fewer`, p: r.atMost },
					{ label: `More than ${count(wanted)}`, p: r.moreThan },
					{ label: `Fewer than ${count(wanted)}`, p: r.lessThan },
				],
			},
		};
	}, [mode, favourable, total, a, b, relation, p, n, k, target]);

	return (
		<ToolShell>
			<ToolModeTabs
				tabs={[
					{ value: "single", label: "One event" },
					{ value: "two", label: "Two events" },
					{ value: "trials", label: "Repeated tries" },
				]}
				value={mode}
				onChange={(v) => setMode(v as Mode)}
				ariaLabel="Kind of probability"
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						{mode === "single" && (
							<>
								<ToolSectionTitle title="Count the outcomes" subtitle="For equally likely outcomes. The example is drawing an ace from a deck of 52 cards." />
								<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
									<ToolField label="Outcomes you want" inputMode="numeric" autoComplete="off" value={favourable} onChange={(e) => setFavourable(e.target.value)} />
									<ToolField label="All possible outcomes" inputMode="numeric" autoComplete="off" value={total} onChange={(e) => setTotal(e.target.value)} />
								</div>
							</>
						)}
						{mode === "two" && (
							<>
								<ToolSectionTitle title="Two events" subtitle="The example is a coin landing on heads (A) and a die showing six (B)." />
								<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
									<ToolField label="Chance of A" autoComplete="off" value={a} onChange={(e) => setA(e.target.value)} hint="0.25, 25% or 1/4" />
									<ToolField label="Chance of B" autoComplete="off" value={b} onChange={(e) => setB(e.target.value)} hint="0.25, 25% or 1/4" />
									<ToolField label="How A and B relate" fieldId="prob-relation" className="sm:col-span-2">
										<Select value={relation} onValueChange={(v) => setRelation(v as Relation)}>
											<SelectTrigger id="prob-relation" className="w-full">
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="independent">Independent: one does not affect the other</SelectItem>
												<SelectItem value="exclusive">Mutually exclusive: they cannot both happen</SelectItem>
											</SelectContent>
										</Select>
									</ToolField>
								</div>
							</>
						)}
						{mode === "trials" && (
							<>
								<ToolSectionTitle title="Repeated tries (binomial)" subtitle="The example is rolling a die four times and hoping for a six." />
								<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
									<ToolField label="Chance of success on one try" autoComplete="off" value={p} onChange={(e) => setP(e.target.value)} hint="0.25, 25% or 1/4" />
									<ToolField label="Number of tries" inputMode="numeric" autoComplete="off" value={n} onChange={(e) => setN(e.target.value)} hint={`Up to ${count(MAX_TRIALS)}`} />
									<ToolField label="Number of successes" inputMode="numeric" autoComplete="off" value={k} onChange={(e) => setK(e.target.value)} />
									<ToolField label="You want" fieldId="prob-target">
										<Select value={target} onValueChange={(v) => setTarget(v as Target)}>
											<SelectTrigger id="prob-target" className="w-full">
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												{(Object.keys(TARGETS) as Target[]).map((key) => (
													<SelectItem key={key} value={key}>{TARGETS[key]}</SelectItem>
												))}
											</SelectContent>
										</Select>
									</ToolField>
								</div>
							</>
						)}
						{error && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{error}
							</p>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title={result?.headline ?? "Result"} />
						{!result && <p className="text-sm text-(--color-text-secondary)">The answer appears here once the entries make sense.</p>}
						{result && (
							<>
								<div>
									<p className="break-words text-4xl font-bold tracking-tight">{percentText(result.p)}</p>
									<p className="mt-1 text-sm">{`${decimalProbability(result.p)}${result.p > 0 && result.p < 1 ? `, or ${oneIn(result.p)}` : ""}`}</p>
								</div>
								<ul className="space-y-1 text-sm">
									{result.lines.map((line) => (
										<li key={line}>{line}</li>
									))}
								</ul>
							</>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
			{result && (
				<ToolPanel>
					<ToolSectionTitle title="All the related chances" />
					<table className="w-full text-sm">
						<thead>
							<tr className="text-left text-(--color-text-secondary)">
								<th scope="col" className="py-2 pr-3 font-medium">Outcome</th>
								<th scope="col" className="py-2 pr-3 font-medium">Percent</th>
								<th scope="col" className="py-2 font-medium">Decimal</th>
							</tr>
						</thead>
						<tbody>
							{result.rows.map((row) => (
								<tr key={row.label} className="border-t border-(--color-border)">
									<th scope="row" className="py-1.5 pr-3 text-left font-normal">{row.label}</th>
									<td className="py-1.5 pr-3 font-mono">{percentText(row.p)}</td>
									<td className="py-1.5 font-mono">{decimalProbability(row.p)}</td>
								</tr>
							))}
						</tbody>
					</table>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
