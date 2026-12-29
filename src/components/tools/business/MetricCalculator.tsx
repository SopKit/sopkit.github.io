"use client";

import * as React from "react";
import { Check, Copy, RotateCcw } from "lucide-react";
import { DS, ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { trackToolAction } from "@/lib/analytics";
import { MetricError, METRICS, type MetricField, type MetricMode, type MetricResult } from "@/lib/business/metrics";
import { readNumber } from "@/lib/business/money";

function fieldProblem(field: MetricField, raw: string): string | null {
	if (!raw.trim()) return field.optional ? null : "Enter a number.";
	const value = readNumber(raw);
	if (value === null) return "Use digits only, for example 1250.50.";
	if (field.key !== "growth" && value < 0) return "Use a number of zero or more.";
	if (field.positive && value === 0) return "This has to be above zero.";
	if (field.integer && !Number.isInteger(value)) return "Use a whole number.";
	if (field.max !== undefined && value > field.max) return `The highest value is ${field.max}.`;
	return null;
}

/** Live calculator for one metric; the formulas and field lists live in src/lib/business/metrics.ts. */
export default function MetricCalculator({ metric, toolId }: { metric: string; toolId: string }) {
	const { modes, modesLabel } = METRICS[metric];
	const [modeId, setModeId] = React.useState(modes[0].value);
	const defaults = React.useCallback(
		() => Object.fromEntries(modes.map((m) => [m.value, Object.fromEntries(m.fields.map((f) => [f.key, f.value]))])),
		[modes],
	);
	const [values, setValues] = React.useState<Record<string, Record<string, string>>>(defaults);
	const [copied, setCopied] = React.useState("");
	const mode = modes.find((m) => m.value === modeId) as MetricMode;
	const current = values[modeId];

	const { result, error } = React.useMemo((): { result: MetricResult | null; error: string } => {
		if (mode.fields.some((f) => fieldProblem(f, current[f.key]))) return { result: null, error: "" };
		try {
			return { result: mode.run(Object.fromEntries(mode.fields.map((f) => [f.key, current[f.key].trim() ? readNumber(current[f.key]) : null]))), error: "" };
		} catch (caught) {
			if (caught instanceof MetricError) return { result: null, error: caught.message };
			throw caught;
		}
	}, [mode, current]);

	const main = result?.rows.find((r) => r.main);
	const copy = async () => {
		if (!result) return;
		const text = [
			...mode.fields.filter((f) => current[f.key].trim()).map((f) => `${f.label.replace(" (optional)", "")}: ${current[f.key]}`),
			...result.rows.map((r) => `${r.label}: ${r.value}`),
		].join("\n");
		try {
			await navigator.clipboard.writeText(text);
			setCopied("Copied");
			trackToolAction(toolId, "copy");
		} catch {
			setCopied("The browser blocked copying. Select the text instead.");
		}
	};
	React.useEffect(() => setCopied(""), [values, modeId]);

	return (
		<ToolShell>
			<ToolModeTabs tabs={modes.map(({ value, label }) => ({ value, label }))} value={modeId} onChange={setModeId} ariaLabel={modesLabel} />
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<div className="flex items-start justify-between gap-3">
							<div className="min-w-0">
								<ToolSectionTitle title="Your numbers" subtitle={metric === "ctr" || metric === "conversion-rate" ? undefined : "Use any currency, as long as every amount is in the same one."} />
							</div>
							<Button type="button" variant="ghost" size="sm" className="shrink-0" onClick={() => setValues(defaults())}>
								<RotateCcw className="h-4 w-4" aria-hidden="true" />
								Reset
							</Button>
						</div>
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							{mode.fields.map((field) => (
								<ToolField
									key={`${modeId}-${field.key}`}
									label={field.label}
									inputMode={field.key === "growth" ? "text" : "decimal"}
									autoComplete="off"
									hint={field.hint}
									error={fieldProblem(field, current[field.key]) ?? undefined}
									value={current[field.key]}
									onChange={(e) => setValues((all) => ({ ...all, [modeId]: { ...all[modeId], [field.key]: e.target.value } }))}
								/>
							))}
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="Result" />
						{error && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{error}
							</p>
						)}
						{!result && !error && <p className="text-sm text-(--color-text-secondary)">Fill in the marked fields to see the result.</p>}
						{result && main && (
							<>
								<div>
									<p className="text-sm text-(--color-text-secondary)">{main.label}</p>
									<p className="text-3xl font-bold tabular-nums break-words text-(--color-text-primary)">{main.value}</p>
								</div>
								{result.rows.length > 1 && (
									<dl className={`${DS.panel.divider} space-y-2 text-sm`}>
										{result.rows
											.filter((r) => !r.main)
											.map((row) => (
												<div key={row.label} className="flex justify-between gap-4">
													<dt className="text-(--color-text-secondary)">{row.label}</dt>
													<dd className="text-right font-semibold tabular-nums">{row.value}</dd>
												</div>
											))}
									</dl>
								)}
								{result.notes?.map((note) => (
									<p key={note} className="text-sm text-(--color-text-secondary)">
										{note}
									</p>
								))}
								<Button type="button" variant="outline" size="sm" onClick={() => void copy()}>
									{copied === "Copied" ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
									{copied === "Copied" ? "Copied" : "Copy result"}
								</Button>
								{copied && copied !== "Copied" && (
									<p role="alert" className="text-sm text-(--color-text-error)">
										{copied}
									</p>
								)}
							</>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
			{result?.table && (
				<ToolPanel>
					<ToolSectionTitle title={metric === "revenue" ? "Month by month" : "How it adds up"} />
					<div className="max-h-96 overflow-auto" tabIndex={0} role="group" aria-label={metric === "revenue" ? "Month by month" : "How it adds up"}>
						<table className="w-full text-sm">
							<thead>
								<tr className="text-(--color-text-secondary)">
									{result.table.columns.map((column, i) => (
										<th key={column} scope="col" className={`py-2 pr-3 font-medium ${i ? "text-right" : "text-left"}`}>
											{column}
										</th>
									))}
								</tr>
							</thead>
							<tbody>
								{result.table.rows.map((row) => (
									<tr key={row[0]} className="border-t border-(--color-border)">
										{row.map((cell, i) => (
											<td key={result.table?.columns[i]} className={`py-1.5 pr-3 tabular-nums ${i ? "text-right" : "text-left"}`}>
												{cell}
											</td>
										))}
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
