"use client";

import { useState } from "react";
import { Percent } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { CopySummaryButton } from "@/components/tools/calculators/CopySummaryButton";
import { Choice, DataTable, SmallNote } from "@/components/tools/calculators/finance-ui";
import { PERCENT_RULES, toCgpa, toPercent, twoDecimals } from "@/lib/calculators/cgpa-percentage";

type Direction = "to-percent" | "to-cgpa";

const read = (text: string) => (text.trim() === "" ? Number.NaN : Number(text));
const between = (n: number, min: number, max: number) => n >= min && n <= max;

/** "CGPA × 9.4 + 2" for a rule the visitor typed. */
const ownFormula = (factor: number, constant: number) => `CGPA × ${factor}${constant === 0 ? "" : constant > 0 ? ` + ${constant}` : ` − ${-constant}`}`;

export default function CgpaPercentPanel() {
	const [direction, setDirection] = useState<Direction>("to-percent");
	const [cgpa, setCgpa] = useState("8.2");
	const [percent, setPercent] = useState("75");
	const [ruleId, setRuleId] = useState("x9.5");
	const [factor, setFactor] = useState("9.5");
	const [constant, setConstant] = useState("0");

	const own = ruleId === "own";
	const f = read(factor);
	const c = constant.trim() === "" ? 0 : read(constant);
	const preset = PERCENT_RULES.find((r) => r.id === ruleId);
	const rule = preset ?? { factor: f, constant: c, formula: ownFormula(f, c), usedBy: "" };

	const forward = direction === "to-percent";
	const value = read(forward ? cgpa : percent);
	const valueError = forward
		? between(value, 0, 10) ? null : "Enter a CGPA from 0 to 10. For a 4-point GPA use the 4.0 scale converter."
		: between(value, 0, 100) ? null : "Enter a percentage from 0 to 100.";
	const factorError = own && !between(f, 0.1, 25) ? "Enter a number from 0.1 to 25." : null;
	const constantError = own && !between(c, -100, 100) ? "Enter a number from -100 to 100, or 0." : null;
	const ready = !valueError && !factorError && !constantError;

	const convert = (r: { factor: number; constant: number }) => (forward ? toPercent(value, r.factor, r.constant) : toCgpa(value, r.factor, r.constant));
	const limit = forward ? 100 : 10;
	const show = (n: number) => (between(n, 0, limit) ? `${twoDecimals(n)}${forward ? "%" : ""}` : "Outside the scale");
	const result = ready ? convert(rule) : null;
	const inRange = result !== null && between(result, 0, limit);

	return (
		<ToolGrid>
			<ToolGridMain>
				<ToolPanel>
					<ToolSectionTitle icon={<Percent className="h-4 w-4" aria-hidden="true" />} title="Your grade and your university's rule" />
					<div className="grid gap-4 sm:grid-cols-2">
						<Choice
							id="cgpa-direction"
							label="Convert"
							value={direction}
							onChange={setDirection}
							options={[
								{ value: "to-percent", label: "CGPA to percentage" },
								{ value: "to-cgpa", label: "Percentage to CGPA" },
							]}
						/>
						{forward ? (
							<ToolField label="CGPA (10-point scale)" inputMode="decimal" autoComplete="off" value={cgpa} onChange={(e) => setCgpa(e.target.value)} error={valueError} />
						) : (
							<ToolField label="Percentage" inputMode="decimal" autoComplete="off" value={percent} onChange={(e) => setPercent(e.target.value)} error={valueError} />
						)}
					</div>
					<Choice
						id="cgpa-rule"
						label="Conversion rule"
						value={ruleId}
						onChange={setRuleId}
						options={[...PERCENT_RULES.map((r) => ({ value: r.id, label: r.label })), { value: "own", label: "Another rule" }]}
						hint={preset ? preset.usedBy : "Copy the numbers from your handbook or the back of your transcript."}
					/>
					{own && (
						<div className="grid gap-4 sm:grid-cols-2">
							<ToolField label="Multiply CGPA by" inputMode="decimal" autoComplete="off" value={factor} onChange={(e) => setFactor(e.target.value)} error={factorError} />
							<ToolField label="Then add (or -subtract)" inputMode="decimal" autoComplete="off" value={constant} onChange={(e) => setConstant(e.target.value)} error={constantError} />
						</div>
					)}
				</ToolPanel>
				{ready && (
					<ToolPanel>
						<ToolSectionTitle title="Same grade, other rules" subtitle="Why the rule has to come from your own university." />
						<DataTable label="Result with each rule" head={["Rule", forward ? "Percentage" : "CGPA"]} rows={PERCENT_RULES.map((r) => [r.label, show(convert(r))])} marked={PERCENT_RULES.findIndex((r) => r.id === ruleId)} />
					</ToolPanel>
				)}
			</ToolGridMain>
			<ToolGridSide>
				<ToolPanel>
					<ToolSectionTitle title={forward ? "Percentage" : "CGPA"} />
					<div role="status">
						{result === null ? (
							<p className="text-sm">Correct the marked field to see the result.</p>
						) : inRange ? (
							<>
								<p className="text-4xl font-bold tracking-tight tabular-nums">{show(result)}</p>
								<p className="mt-1 text-sm">Rule used: {rule.formula}</p>
							</>
						) : (
							<p className="text-sm">This rule gives {twoDecimals(result)}{forward ? "%" : ""}, which is outside the scale. Check the numbers, or whether the rule fits your grade.</p>
						)}
					</div>
				</ToolPanel>
				<CopySummaryButton label="Copy result" text={result !== null && inRange ? `CGPA ${forward ? twoDecimals(value) : show(result)} = ${forward ? show(result) : `${twoDecimals(value)}%`}\nRule: ${rule.formula}` : null} />
				<SmallNote>No single formula fits every board and university. CBSE has declared marks, not CGPA, for Class 10 since the 2018 exam. If your rules say a grade must not be converted, give the CGPA as it is.</SmallNote>
			</ToolGridSide>
		</ToolGrid>
	);
}
