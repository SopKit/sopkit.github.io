"use client";

import { useMemo, useState } from "react";
import { HardDrive, Timer } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyValueButton } from "./CopyValueButton";
import { Readout } from "./Readout";
import { SelectField } from "./SelectField";
import { describeDuration, fromBytes, SIZE_UNITS, SPEED_UNITS, toBytes, transferSeconds } from "@/lib/units/data-size";
import { formatNumber, parseNumber, type NumberText } from "@/lib/units/number-text";
import { rat, toNumber, type Rational } from "@/lib/units/rational";

const UNIT_OPTIONS = SIZE_UNITS.map((unit) => ({ value: unit.id, label: `${unit.id} (${unit.name})` }));
const SPEED_OPTIONS = SPEED_UNITS.map((unit) => ({ value: unit.id, label: unit.label }));
const COMMON_SPEEDS = [10, 50, 100, 300, 1000];

const show = (value: NumberText, unit: string) => `${value.exact ? "" : "≈ "}${value.text} ${unit}`;

/** The unit a file manager would pick: the largest one that keeps the number at 1 or more. */
function bestFit(bytes: Rational, group: "decimal" | "binary"): string {
	const units = SIZE_UNITS.filter((unit) => unit.group === group);
	const fit = [...units].reverse().find((unit) => toNumber(fromBytes(bytes, unit.id)) >= 1);
	return fit?.id ?? units[0].id;
}

export function DataSizeConverter() {
	const [value, setValue] = useState("1.5");
	const [unit, setUnit] = useState("GB");
	const [speed, setSpeed] = useState("100");
	const [speedUnit, setSpeedUnit] = useState("Mbps");

	const size = useMemo(() => {
		const parsed = parseNumber(value);
		if (parsed.ok === false) return { error: value.trim() ? parsed.error : "Enter a size to convert." };
		if (parsed.value.n < 0n) return { error: "A size cannot be below zero." };
		return { bytes: toBytes(parsed.value, unit), note: parsed.note };
	}, [value, unit]);

	const rate = useMemo(() => {
		const parsed = parseNumber(speed);
		if (!parsed.ok || parsed.value.n <= 0n) return null;
		return parsed.value;
	}, [speed]);

	const bytes = "bytes" in size ? size.bytes : null;
	const rowsFor = (group: "bits" | "decimal" | "binary") =>
		bytes
			? SIZE_UNITS.filter((u) => u.group === group && u.id !== "B").map((u) => ({
					label: `${u.id} (${u.name})`,
					value: show(formatNumber(fromBytes(bytes, u.id)), u.id),
				}))
			: [];
	const binaryUnit = bytes && bytes.n > 0n ? bestFit(bytes, "binary") : null;
	const decimalUnit = bytes && bytes.n > 0n ? bestFit(bytes, "decimal") : null;
	const inDecimal = bytes && decimalUnit ? formatNumber(fromBytes(bytes, decimalUnit), { decimals: 2 }) : null;
	const inBinary = bytes && binaryUnit && binaryUnit !== "B" ? formatNumber(fromBytes(bytes, binaryUnit), { decimals: 2 }) : null;
	const seconds = bytes && rate ? toNumber(transferSeconds(bytes, rate, speedUnit)) : null;

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<HardDrive className="h-4 w-4" aria-hidden="true" />} title="Size" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ToolField
								label="Size"
								type="text"
								inputMode="decimal"
								autoComplete="off"
								value={value}
								onChange={(e) => setValue(e.target.value)}
								error={"error" in size ? size.error : undefined}
								hint={"note" in size ? size.note : undefined}
							/>
							<SelectField id="data-unit" label="Unit" value={unit} options={UNIT_OPTIONS} onChange={setUnit} />
						</div>
						{bytes && (
							<div aria-live="polite" className="space-y-1 border-t border-(--color-border) pt-4">
								<p className="break-words font-mono text-2xl font-bold text-(--color-text-primary) sm:text-3xl">{show(formatNumber(bytes, { maxExact: 24 }), "bytes")}</p>
								{inDecimal && inBinary && decimalUnit && (
									<p className="text-sm text-(--color-text-secondary)">
										{show(inDecimal, decimalUnit)} on a product label or in macOS. {inBinary.text} {binaryUnit} in binary units, which Windows prints as {inBinary.text} {binaryUnit?.replace("i", "")}.
									</p>
								)}
							</div>
						)}
						<CopyValueButton value={bytes ? formatNumber(bytes, { maxExact: 24 }).plain : ""} label="Copy bytes" />
					</ToolPanel>

					<ToolPanel>
						<ToolSectionTitle icon={<Timer className="h-4 w-4" aria-hidden="true" />} title="Download time" subtitle="At a steady speed. Real transfers are slower, because Wi-Fi, the server and protocol overhead take a share." />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ToolField
								label="Speed"
								type="text"
								inputMode="decimal"
								autoComplete="off"
								value={speed}
								onChange={(e) => setSpeed(e.target.value)}
								error={rate ? undefined : "Enter a speed above 0 to get a time."}
							/>
							<SelectField id="speed-unit" label="Speed unit" value={speedUnit} options={SPEED_OPTIONS} onChange={setSpeedUnit} />
						</div>
						{seconds !== null && (
							<p aria-live="polite" className="break-words font-mono text-2xl font-bold text-(--color-text-primary)">
								{describeDuration(seconds)}
							</p>
						)}
						{bytes && (
							<Readout
								rows={COMMON_SPEEDS.map((mbps) => ({
									label: mbps >= 1000 ? `At ${mbps / 1000} Gbps` : `At ${mbps} Mbps`,
									value: describeDuration(toNumber(transferSeconds(bytes, rat(mbps), "Mbps"))),
								}))}
							/>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					{bytes ? (
						<>
							<ToolPanel>
								<ToolSectionTitle title="Decimal units" subtitle="Steps of 1,000. Drive makers, networks and macOS." />
								<Readout rows={rowsFor("decimal")} />
							</ToolPanel>
							<ToolPanel>
								<ToolSectionTitle title="Binary units" subtitle="Steps of 1,024. Memory and Windows file sizes." />
								<Readout rows={rowsFor("binary")} />
							</ToolPanel>
							<ToolPanel>
								<ToolSectionTitle title="Bits" subtitle="8 bits make a byte. Connection speeds count bits." />
								<Readout rows={rowsFor("bits")} />
							</ToolPanel>
						</>
					) : (
						<ToolPanel>
							<p className="text-sm text-(--color-text-secondary)">Enter a size to see it in every unit.</p>
						</ToolPanel>
					)}
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
