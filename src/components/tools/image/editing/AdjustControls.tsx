"use client";

import type { Adjustments } from "@/lib/image/photo-adjust";
import { RangeField } from "./controls";

const SLIDERS = [
	["brightness", "Brightness", 0, 200, 1, "%"],
	["contrast", "Contrast", 0, 200, 1, "%"],
	["saturation", "Color strength", 0, 200, 1, "%"],
	["warmth", "Warmth", -100, 100, 1, ""],
	["sharpness", "Sharpness", 0, 100, 1, ""],
	["blur", "Blur", 0, 20, 0.5, " px"],
] as const satisfies readonly (readonly [keyof Adjustments, string, number, number, number, string])[];

export function AdjustControls({
	value,
	disabled,
	onChange,
}: {
	value: Adjustments;
	disabled?: boolean;
	onChange: (key: keyof Adjustments, value: number) => void;
}) {
	return (
		<div className="space-y-3">
			{SLIDERS.map(([key, label, min, max, step, unit]) => (
				<RangeField key={key} label={label} value={value[key]} min={min} max={max} step={step} unit={unit} disabled={disabled} onChange={(next) => onChange(key, next)} />
			))}
		</div>
	);
}
