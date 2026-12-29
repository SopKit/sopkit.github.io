"use client";

import { useState } from "react";

interface NumberBoxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "min" | "max"> {
	value: number;
	min?: number;
	max?: number;
	onValue: (value: number) => void;
}

/**
 * Number input that lets you clear it and type freely. Only complete, in-range
 * numbers reach the tool; leaving the box restores the current value.
 */
export function NumberBox({ value, min = 0, max = 100, onValue, className, ...rest }: NumberBoxProps) {
	const [draft, setDraft] = useState<string | null>(null);
	return (
		<input
			{...rest}
			type="number"
			inputMode="decimal"
			min={min}
			max={max}
			value={draft ?? String(value)}
			onChange={(event) => {
				setDraft(event.target.value);
				const next = Number.parseFloat(event.target.value);
				if (Number.isFinite(next)) onValue(Math.min(max, Math.max(min, next)));
			}}
			onBlur={() => setDraft(null)}
			className={
				className ??
				"h-11 w-full min-w-0 rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) px-3 text-base text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-(--color-accent) sm:text-sm"
			}
		/>
	);
}
