"use client";

import * as React from "react";
import { Binary } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyValueButton } from "@/components/tools/units/CopyValueButton";
import { Readout } from "@/components/tools/units/Readout";
import { SelectField } from "@/components/tools/units/SelectField";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { bitLength, digitRange, fixedWidth, groupDigits, parseInBase, toBase } from "@/lib/units/number-base";

const FIXED: { base: number; label: string }[] = [
	{ base: 10, label: "Decimal (base 10)" },
	{ base: 16, label: "Hexadecimal (base 16)" },
	{ base: 8, label: "Octal (base 8)" },
	{ base: 2, label: "Binary (base 2)" },
];

const OTHER_BASES = Array.from({ length: 35 }, (_, i) => i + 2)
	.filter((base) => ![2, 8, 10, 16].includes(base))
	.map((base) => ({ value: String(base), label: `Base ${base}` }));

const WIDTHS = [8, 16, 32, 64].map((bits) => ({ value: String(bits), label: `${bits} bits` }));

export default function JellyNumberBaseTool() {
	const [active, setActive] = React.useState<{ base: number; raw: string }>({ base: 10, raw: "255" });
	const [otherBase, setOtherBase] = React.useState(36);
	const [grouped, setGrouped] = React.useState(true);
	const [bits, setBits] = React.useState(8);

	const parsed = React.useMemo(() => parseInBase(active.raw, active.base), [active]);
	const value = parsed.ok ? parsed.value : null;

	const outputFor = (base: number) => {
		if (!value) return null;
		return toBase(value, base);
	};
	const register = value ? fixedWidth(value, bits) : null;
	const length = value ? bitLength(value) : null;

	const renderField = (base: number, id: string, label: string) => {
		const isActive = active.base === base;
		const output = isActive ? null : outputFor(base);
		const text = isActive ? active.raw : output ? (grouped ? groupDigits(output.text, base) : output.text) : "";
		const error = isActive && parsed.ok === false && active.raw.trim() ? parsed.error : undefined;
		const hint = output && !output.exact ? (output.repeats ? `Does not end. ${output.repeats} repeats forever.` : "Does not end within 64 places. Cut, not rounded.") : undefined;
		const plain = isActive ? (value ? toBase(value, base).text : "") : (output?.text ?? "");
		return (
			<div key={id} className="flex items-end gap-2">
				<div className="min-w-0 flex-1">
					<ToolField label={label} fieldId={id} error={error}>
						<Input
							id={id}
							type="text"
							autoComplete="off"
							autoCapitalize="off"
							spellCheck={false}
							inputMode={base <= 10 ? "decimal" : "text"}
							value={text}
							onChange={(e) => setActive({ base, raw: e.target.value })}
							className="h-11 font-mono text-base"
						/>
					</ToolField>
					{hint && <p className="mt-1 break-words text-xs text-(--color-text-secondary)">{hint}</p>}
				</div>
				<CopyValueButton value={plain} label="Copy" className="shrink-0 self-start mt-[1.625rem]" />
			</div>
		);
	};

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Binary className="h-4 w-4" aria-hidden="true" />} title="Number" subtitle="Type in any box and the others follow. Fractions, minus signs and 0x, 0o or 0b prefixes are fine." />
						{FIXED.map(({ base, label }) => renderField(base, `base-${base}`, label))}
						<div className="space-y-4 border-t border-(--color-border) pt-4">
							<SelectField
								id="other-base"
								label="Another base"
								value={String(otherBase)}
								options={OTHER_BASES}
								onChange={(next) => {
									// Keep the number, not the digits, when the box being typed in changes base.
									if (active.base === otherBase) setActive({ base: 10, raw: value ? toBase(value, 10).text : "" });
									setOtherBase(Number(next));
								}}
								className="sm:w-44"
							/>
							{renderField(otherBase, "base-other", `Base ${otherBase} (digits ${digitRange(otherBase)})`)}
						</div>
						<div className="flex items-center justify-between gap-3 border-t border-(--color-border) pt-4">
							<Label htmlFor="group-digits">Space digits into groups</Label>
							<Switch id="group-digits" checked={grouped} onCheckedChange={setGrouped} />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="In a register" subtitle="How a processor stores the same number in a fixed number of bits." />
						<SelectField id="register-bits" label="Width" value={String(bits)} options={WIDTHS} onChange={(next) => setBits(Number(next))} />
						<div aria-live="polite">
							{!value ? (
								<p className="text-sm text-(--color-text-secondary)">Enter a number to see its bits.</p>
							) : !register ? (
								<p className="text-sm text-(--color-text-secondary)">Whole numbers only. A fraction needs a floating-point format.</p>
							) : !register.fits ? (
								<p className="text-sm text-(--color-text-primary)">
									Does not fit in {bits} bits{length ? `. It needs ${length}` : ""}.
								</p>
							) : (
								<Readout
									rows={[
										{ label: "Bits", value: groupDigits(register.binary ?? "", 2) },
										{ label: "Hex", value: `0x${register.hex}` },
										{ label: "Read as unsigned", value: register.unsigned },
										{ label: "Read as signed", value: register.signed, note: "Two's complement" },
									]}
								/>
							)}
						</div>
						{length !== null && value && (
							<p className="text-xs text-(--color-text-secondary)">
								The number itself is {length} {length === 1 ? "bit" : "bits"} long, without a sign.
							</p>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
