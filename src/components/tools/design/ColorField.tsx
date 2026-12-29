"use client";

import { Pipette } from "lucide-react";
import { useSyncExternalStore } from "react";
import { ToolField } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ColorFieldProps {
	label: string;
	fieldId: string;
	value: string;
	/** Six-digit HEX for the color box, which can hold nothing else. */
	swatch: string;
	onChange: (value: string) => void;
	error?: string;
	hint?: string;
	placeholder?: string;
}

interface EyeDropperWindow {
	EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> };
}

const neverChanges = () => () => {};
const canPickFromScreen = () => "EyeDropper" in window;

/** Color box, text box and, where the browser has one, a button that picks a color anywhere on the screen. */
export function ColorField({ label, fieldId, value, swatch, onChange, error, hint, placeholder }: ColorFieldProps) {
	const hasDropper = useSyncExternalStore(neverChanges, canPickFromScreen, () => false);

	const pick = async () => {
		const Dropper = (window as EyeDropperWindow).EyeDropper;
		if (!Dropper) return;
		try {
			onChange((await new Dropper().open()).sRGBHex);
		} catch {
			// Escape closes the picker; the color stays as it was.
		}
	};

	return (
		<ToolField label={label} fieldId={fieldId} error={error} hint={hint}>
			<div id={`${fieldId}-group`} className="flex items-center gap-2">
				<input
					type="color"
					aria-label={`${label}: open the color box`}
					value={swatch}
					onChange={(event) => onChange(event.target.value)}
					className="h-11 w-14 shrink-0 cursor-pointer rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) p-1 focus-visible:ring-2 focus-visible:ring-(--color-accent)"
				/>
				<div className="min-w-0 flex-1">
					<Input
						id={fieldId}
						type="text"
						value={value}
						placeholder={placeholder}
						onChange={(event) => onChange(event.target.value)}
						spellCheck={false}
						autoCapitalize="off"
						autoComplete="off"
						aria-invalid={error ? true : undefined}
						aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
						className="font-mono"
					/>
				</div>
				{hasDropper && (
					<Button type="button" variant="outline" onClick={() => void pick()} aria-label={`${label}: pick from the screen`} title="Pick from the screen" className="h-11 w-11 shrink-0 px-0">
						<Pipette className="h-4 w-4" aria-hidden="true" />
					</Button>
				)}
			</div>
		</ToolField>
	);
}
