"use client";

import { useMemo, useState, type ReactNode } from "react";
import { ArrowRightLeft, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	ToolShell,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
	ToolField,
} from "@/components/tools/shared/design-system";
import { CopyValueButton } from "@/components/tools/units/CopyValueButton";
import { LocalLandUnit } from "@/components/tools/units/LocalLandUnit";
import { SelectField } from "@/components/tools/units/SelectField";
import { commonRows, convertAll, unitRate } from "@/lib/units/convert";
import type { FormatOptions } from "@/lib/units/number-text";
import { UNIT_PRESETS, type UnitDef, type UnitPreset } from "@/lib/units/unit-presets";

export type { UnitPreset };

const ROUNDING: { value: string; label: string; options: FormatOptions }[] = [
	{ value: "auto", label: "Automatic", options: {} },
	{ value: "0", label: "Whole number", options: { decimals: 0 } },
	{ value: "1", label: "1 decimal", options: { decimals: 1 } },
	{ value: "2", label: "2 decimals", options: { decimals: 2 } },
	{ value: "3", label: "3 decimals", options: { decimals: 3 } },
	{ value: "4", label: "4 decimals", options: { decimals: 4 } },
	{ value: "full", label: "15 digits", options: { significant: 15 } },
];

const INPUT_HINT: Partial<Record<UnitPreset, string>> = {
	mass: "With From set to Pound or Stone you can type 7 lb 11 oz or 11 st 6 lb.",
	length: "Fractions work too: 5 1/2. With From set to Foot you can type 5'11\".",
	angle: "With From set to Degree you can type 30°15'50\".",
	pace: "Type a pace as minutes:seconds, such as 5:30.",
};

/** "10 kg", but "90°" and "5:30 /km" the way people write them. */
function withSymbol(value: string, unit: UnitDef): string {
	return /^[°′″]$/.test(unit.symbol) ? `${value}${unit.symbol}` : `${value} ${unit.symbol}`;
}

/** What was typed, for values such as 5'11" or 30°15'50" that would only show rounded as a decimal. */
function asTyped(raw: string, unit: UnitDef): string {
	const text = raw.trim();
	return /^[\d.,\s/e+-]+$/i.test(text) ? withSymbol(text, unit) : text;
}

interface UniversalUnitConverterProps {
	preset: UnitPreset;
	/** Shown above the converter, for a page that covers several quantities. */
	header?: ReactNode;
}

export default function UniversalUnitConverter({ preset, header }: UniversalUnitConverterProps) {
	const def = UNIT_PRESETS[preset];
	const [fromId, setFromId] = useState(def.from);
	const [toId, setToId] = useState(def.to);
	const [input, setInput] = useState(def.value);
	const [rounding, setRounding] = useState("auto");

	const from = def.units.find((u) => u.id === fromId) ?? def.units[0];
	const to = def.units.find((u) => u.id === toId) ?? def.units[0];
	const options = ROUNDING.find((r) => r.value === rounding)?.options;
	const conversion = useMemo(() => convertAll(preset, from.id, input, options), [preset, from.id, input, options]);
	const target = conversion.ok ? conversion.rows.find((row) => row.unit.id === to.id)?.result : null;
	const source = conversion.ok ? conversion.rows.find((row) => row.unit.id === from.id)?.result : null;
	const forward = unitRate(from, to);
	const backward = unitRate(to, from);
	const unitOptions = def.units.map((unit) => ({ value: unit.id, label: `${unit.label} (${unit.symbol})` }));
	const definitions = [...new Set([from.basis, to.basis].filter(Boolean))];
	const table = useMemo(
		// Long exact decimals crowd a small table, so it rounds sooner than the result above it.
		() => commonRows(preset, from.id, to.id, rounding === "auto" ? { maxExact: 9 } : options),
		[preset, from.id, to.id, rounding, options],
	);

	const reset = () => {
		setInput(def.value);
		setFromId(def.from);
		setToId(def.to);
		setRounding("auto");
	};

	return (
		<ToolShell>
			{header}
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<div className="flex items-center justify-between gap-3">
							<ToolSectionTitle icon={<ArrowRightLeft className="h-4 w-4" aria-hidden="true" />} title={def.title} />
							<Button type="button" variant="ghost" size="sm" onClick={reset}>
								<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
								Reset
							</Button>
						</div>

						<ToolField
							label="Value"
							fieldId="val-in"
							hint={INPUT_HINT[preset]}
							error={conversion.ok === false ? conversion.error : undefined}
						>
							<Input
								id="val-in"
								type="text"
								// The iPhone decimal keypad has no minus sign, which temperatures need.
								inputMode={INPUT_HINT[preset] || preset === "temperature" ? "text" : "decimal"}
								autoComplete="off"
								spellCheck={false}
								value={input}
								onChange={(e) => setInput(e.target.value)}
								className="h-11 font-mono text-base"
							/>
						</ToolField>
						{conversion.ok && conversion.note && <p className="text-xs text-(--color-text-secondary)">{conversion.note}</p>}

						<div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
							<SelectField id="from-u" label="From" value={from.id} options={unitOptions} onChange={setFromId} />
							<div className="flex justify-center">
								<Button
									type="button"
									variant="outline"
									size="icon"
									className="h-11 w-11 shrink-0"
									onClick={() => {
										setFromId(to.id);
										setToId(from.id);
									}}
									aria-label="Swap From and To"
								>
									<ArrowRightLeft className="h-4 w-4" aria-hidden="true" />
								</Button>
							</div>
							<SelectField id="to-u" label="To" value={to.id} options={unitOptions} onChange={setToId} />
						</div>

						<div className="border-t border-(--color-border) pt-4" aria-live="polite">
							{conversion.ok && source && (
								<p className="text-sm text-(--color-text-secondary)">
									{source.exact ? withSymbol(source.text, from) : asTyped(input, from)} {target?.exact ? "=" : target ? "≈" : ""}
								</p>
							)}
							{target ? (
								<p className="break-words font-mono text-3xl font-bold text-(--color-text-primary) sm:text-4xl">{withSymbol(target.text, to)}</p>
							) : (
								<p className="text-sm text-(--color-text-secondary)">
									{conversion.ok ? `There is no ${to.label.toLowerCase()} for this value.` : "Correct the value above to see a result."}
								</p>
							)}
						</div>

						<div className="flex flex-wrap items-end justify-between gap-3">
							<SelectField id="round-u" label="Rounding" value={rounding} options={ROUNDING} onChange={setRounding} className="w-full sm:w-44" />
							<CopyValueButton value={target?.plain ?? ""} label="Copy number" />
						</div>
					</ToolPanel>

					{(forward || definitions.length > 0) && from.id !== to.id && (
						<ToolPanel>
							<ToolSectionTitle title="How it is worked out" />
							<ul className="space-y-1.5 text-sm text-(--color-text-primary)">
								{forward && (
									<li>
										{withSymbol("1", from)} {forward.exact ? "=" : "≈"} {withSymbol(forward.text, to)}
									</li>
								)}
								{backward && (
									<li>
										{withSymbol("1", to)} {backward.exact ? "=" : "≈"} {withSymbol(backward.text, from)}
									</li>
								)}
								{definitions.map((line) => (
									<li key={line} className="text-(--color-text-secondary)">
										{line}
									</li>
								))}
							</ul>
						</ToolPanel>
					)}

					{table.length > 0 && (
						<ToolPanel>
							<ToolSectionTitle title="Common values" />
							<table className="w-full text-sm">
								<caption className="sr-only">
									{from.label} to {to.label}
								</caption>
								<thead>
									<tr className="border-b border-(--color-border) text-left text-(--color-text-secondary)">
										<th scope="col" className="py-2 pr-3 font-medium">
											{from.label}
										</th>
										<th scope="col" className="py-2 text-right font-medium">
											{to.label}
										</th>
									</tr>
								</thead>
								<tbody>
									{table.map((row) => (
										<tr key={row.from} className="border-b border-(--color-border) last:border-0">
											<th scope="row" className="whitespace-nowrap py-2 pr-3 text-left font-mono font-normal text-(--color-text-primary)">
												{withSymbol(row.from, from)}
											</th>
											<td className="break-words py-2 text-right font-mono text-(--color-text-primary)">
												{row.to.exact ? "" : "≈ "}
												{withSymbol(row.to.text, to)}
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</ToolPanel>
					)}
					{preset === "area" && <LocalLandUnit />}
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="In every unit" subtitle="Choose a row to make it the To unit." />
						{conversion.ok ? (
							<ul className="divide-y divide-(--color-border)">
								{conversion.compound && (
									<li className="flex items-baseline justify-between gap-3 px-2 py-2.5 text-sm">
										<span className="text-(--color-text-secondary)">{conversion.compound.label}</span>
										<span className="text-right font-mono font-medium">{conversion.compound.text}</span>
									</li>
								)}
								{conversion.rows.map(({ unit, result }) => (
									<li key={unit.id}>
										<button
											type="button"
											aria-pressed={unit.id === to.id}
											onClick={() => setToId(unit.id)}
											className={`flex min-h-10 w-full items-baseline justify-between gap-3 px-2 py-2.5 text-left text-sm hover:bg-(--color-background-muted) focus-visible:outline-2 focus-visible:outline-(--color-accent) ${
												unit.id === to.id ? "bg-(--color-background-muted) font-semibold" : ""
											}`}
										>
											<span className="min-w-0 text-(--color-text-secondary)">{unit.label}</span>
											<span className="min-w-0 break-words text-right font-mono text-(--color-text-primary)">
												{result ? `${result.exact ? "" : "≈ "}${withSymbol(result.text, unit)}` : "none"}
											</span>
										</button>
									</li>
								))}
							</ul>
						) : (
							<p className="text-sm text-(--color-text-secondary)">Every unit appears here once the value can be read.</p>
						)}
						<p className="text-xs text-(--color-text-secondary)">≈ marks a rounded number. Numbers without it are exact.</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
