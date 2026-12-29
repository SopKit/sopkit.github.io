"use client";

import { ToolField, ToolModeTabs } from "@/components/tools/shared/design-system";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ACTIVITY_LEVELS, type Sex, type UnitSystem } from "@/lib/health/body-metrics";
import type { BodyForm } from "./useBodyForm";

export function UnitTabs({ form }: { form: BodyForm }) {
	return (
		<ToolModeTabs
			ariaLabel="Units"
			tabs={[
				{ value: "metric", label: "Metric (kg, cm)" },
				{ value: "us", label: "US (lb, ft, in)" },
			]}
			value={form.units}
			onChange={(v) => form.setUnits(v as UnitSystem)}
		/>
	);
}

export function SexField({ form, id }: { form: BodyForm; id: string }) {
	return (
		<ToolField label="Sex" fieldId={id}>
			<Select value={form.sex} onValueChange={(v) => form.setSex(v as Sex)}>
				<SelectTrigger id={id} className="w-full">
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="male">Male</SelectItem>
					<SelectItem value="female">Female</SelectItem>
				</SelectContent>
			</Select>
		</ToolField>
	);
}

export function AgeField({ form }: { form: BodyForm }) {
	return (
		<ToolField
			label="Age (years)"
			type="number"
			inputMode="numeric"
			min="18"
			max="100"
			step="1"
			value={form.age}
			onChange={(e) => form.setAge(e.target.value)}
			error={form.errors.age}
		/>
	);
}

export function WeightField({ form, optional }: { form: BodyForm; optional?: boolean }) {
	return (
		<ToolField
			label={form.units === "metric" ? "Weight (kg)" : "Weight (lb)"}
			type="number"
			inputMode="decimal"
			min="0"
			step="0.1"
			value={form.weight}
			onChange={(e) => form.setWeight(e.target.value)}
			hint={optional ? "Optional" : undefined}
			error={optional && form.weight.trim() === "" ? null : form.errors.weight}
		/>
	);
}

export function HeightField({ form }: { form: BodyForm }) {
	if (form.units === "metric") {
		return (
			<ToolField
				label="Height (cm)"
				type="number"
				inputMode="decimal"
				min="0"
				step="0.1"
				value={form.height}
				onChange={(e) => form.setHeight(e.target.value)}
				error={form.errors.height}
			/>
		);
	}
	return (
		<div>
			<div className="grid grid-cols-2 gap-3">
				<ToolField label="Height (ft)" type="number" inputMode="numeric" min="3" max="7" step="1" value={form.feet} onChange={(e) => form.setFeet(e.target.value)} />
				<ToolField label="and (in)" type="number" inputMode="decimal" min="0" max="11.9" step="0.1" value={form.inches} onChange={(e) => form.setInches(e.target.value)} />
			</div>
			{form.errors.height && (
				<p role="alert" className="mt-1 text-xs font-medium text-rose-700 dark:text-rose-300">
					{form.errors.height}
				</p>
			)}
		</div>
	);
}

export function ActivityField({ value, onChange, id }: { value: string; onChange: (value: string) => void; id: string }) {
	return (
		<ToolField label="Activity in a normal week" fieldId={id} hint="Between two levels? Start with the lower one.">
			<Select value={value} onValueChange={onChange}>
				<SelectTrigger id={id} className="w-full">
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					{ACTIVITY_LEVELS.map((level) => (
						<SelectItem key={level.factor} value={String(level.factor)}>
							{`${level.name}: ${level.detail} (× ${level.factor})`}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</ToolField>
	);
}
