"use client";

import { useId, useState } from "react";
import { Plus, X } from "lucide-react";
import { NumberBox } from "@/components/tools/developer/NumberBox";
import { ToolField } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { readHex, type LabField, type LabValue, type ListField, type RangeField, type Row } from "@/lib/css/lab/core";

const BOX =
	"h-10 min-w-0 rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) px-2 text-base text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-(--color-accent) sm:text-sm";
const LABEL = "text-sm font-medium text-(--color-text-primary)";

/** Turns any colour the browser knows, such as rgb(), hsl() or a name, into hex. Transparency is dropped. */
function browserColor(text: string): string | null {
	if (!text.trim() || !CSS.supports("color", text) || /^(inherit|initial|unset|revert|currentcolor|transparent)/i.test(text.trim())) return null;
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 1;
	const context = canvas.getContext("2d");
	if (!context) return null;
	context.fillStyle = text;
	context.fillRect(0, 0, 1, 1);
	const [r, g, b, alpha] = context.getImageData(0, 0, 1, 1).data;
	return alpha === 0 ? null : `#${[r, g, b].map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

interface RangeInputProps {
	field: Pick<RangeField, "label" | "min" | "max" | "step" | "unit">;
	value: number;
	/** Name of the row this belongs to, for screen readers. */
	of?: string;
	onChange: (value: number) => void;
}

/** Slider for feel, number box for the exact value. */
export function RangeInput({ field: { label, min, max, step = 1, unit }, value, of, onChange }: RangeInputProps) {
	const id = useId();
	const name = of ? `${of}: ${label}` : label;
	return (
		<div className="min-w-0">
			<div className="flex items-center justify-between gap-2">
				<label htmlFor={id} className={LABEL}>
					{label}
				</label>
				<span className="flex shrink-0 items-center gap-1 text-sm text-(--color-text-secondary)">
					<NumberBox value={value} min={min} max={max} step={step} onValue={onChange} aria-label={`${name}${unit ? ` in ${unit}` : ""}, exact value`} className={`${BOX} w-20 text-right tabular-nums`} />
					<span className="w-5">{unit}</span>
				</span>
			</div>
			<input
				id={id}
				type="range"
				min={min}
				max={max}
				step={step}
				value={value}
				aria-label={of ? name : undefined}
				onChange={(event) => onChange(Number(event.target.value))}
				className="h-8 w-full cursor-pointer accent-(--color-accent)"
			/>
		</div>
	);
}

interface ColorInputProps {
	label: string;
	value: string;
	of?: string;
	onChange: (value: string) => void;
}

export function ColorInput({ label, value, of, onChange }: ColorInputProps) {
	const id = useId();
	const [draft, setDraft] = useState<string | null>(null);
	const name = of ? `${of}: ${label}` : label;
	const isWrong = draft !== null && (readHex(draft) ?? browserColor(draft)) === null;
	return (
		<div className="min-w-0 space-y-1">
			<label htmlFor={id} className={`block ${LABEL}`}>
				{label}
			</label>
			<div className="flex items-center gap-2">
				<input
					id={id}
					type="color"
					value={value}
					aria-label={of ? name : undefined}
					onChange={(event) => {
						setDraft(null);
						onChange(event.target.value);
					}}
					className="h-10 w-12 shrink-0 cursor-pointer rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) p-1 focus-visible:outline-2 focus-visible:outline-(--color-accent)"
				/>
				<input
					type="text"
					value={draft ?? value}
					spellCheck={false}
					autoComplete="off"
					aria-label={`${name}, colour code`}
					aria-invalid={isWrong || undefined}
					onChange={(event) => {
						const text = event.target.value;
						setDraft(text);
						const next = readHex(text) ?? browserColor(text);
						if (next) onChange(next);
					}}
					onBlur={() => setDraft(null)}
					className={`${BOX} w-full font-mono`}
				/>
			</div>
			{isWrong && (
				<p role="alert" className="text-xs text-(--color-text-error)">
					Not a colour yet. Write it like #7c3aed, rgb(124, 58, 237) or teal.
				</p>
			)}
		</div>
	);
}

function ListInput({ field, value, onChange }: { field: ListField; value: Row[]; onChange: (value: Row[]) => void }) {
	const change = (index: number, name: string, next: string | number) => onChange(value.map((row, at) => (at === index ? { ...row, [name]: next } : row)));
	return (
		<fieldset className="space-y-3">
			<legend className={`${LABEL} mb-2`}>{field.label}</legend>
			{value.length === 0 && <p className="text-sm text-(--color-text-secondary)">None. Add one with the button below.</p>}
			{value.map((row, index) => {
				const name = `${field.item} ${index + 1}`;
				return (
					// Rows have no identity of their own: their place in the list is what they are.
					<div key={index} className="space-y-2 rounded-(--radius-container) border border-(--color-border) p-3">
						<div className="flex items-center justify-between gap-2">
							<span className="text-sm font-semibold text-(--color-text-primary)">{name}</span>
							<Button
								type="button"
								variant="ghost"
								size="sm"
								disabled={value.length <= field.min}
								aria-label={`Remove ${name.toLowerCase()}`}
								onClick={() => onChange(value.filter((_, at) => at !== index))}
							>
								<X aria-hidden="true" className="h-4 w-4" />
								Remove
							</Button>
						</div>
						<div className="grid grid-cols-1 gap-x-5 gap-y-2 sm:grid-cols-2">
							{field.columns.map((column) =>
								column.kind === "color" ? (
									<ColorInput key={column.name} label={column.label} of={name} value={String(row[column.name])} onChange={(next) => change(index, column.name, next)} />
								) : (
									<RangeInput key={column.name} field={column} of={name} value={Number(row[column.name])} onChange={(next) => change(index, column.name, next)} />
								),
							)}
						</div>
					</div>
				);
			})}
			<Button type="button" variant="outline" size="sm" disabled={value.length >= field.max} onClick={() => onChange([...value, field.next(value)])}>
				<Plus aria-hidden="true" className="h-4 w-4" />
				Add {field.item.toLowerCase()}
			</Button>
		</fieldset>
	);
}

export function LabFieldInput({ field, value, onChange }: { field: LabField; value: LabValue; onChange: (value: LabValue) => void }) {
	const id = useId();
	switch (field.kind) {
		case "range":
			return <RangeInput field={field} value={Number(value)} onChange={onChange} />;
		case "color":
			return <ColorInput label={field.label} value={String(value)} onChange={onChange} />;
		case "choice":
			return (
				<ToolField label={field.label} htmlFor={id}>
					<select id={id} value={String(value)} onChange={(event) => onChange(event.target.value)} className={`${BOX} w-full`}>
						{field.options.map((option) => (
							<option key={option.value} value={option.value}>
								{option.label}
							</option>
						))}
					</select>
				</ToolField>
			);
		case "text":
			return <ToolField label={field.label} htmlFor={id} value={String(value)} maxLength={field.maxLength} onChange={(event) => onChange(event.target.value)} />;
		case "toggle":
			return (
				<label className={`flex min-h-10 items-center gap-2 self-end ${LABEL}`}>
					<input type="checkbox" checked={value === true} onChange={(event) => onChange(event.target.checked)} className="h-4 w-4 accent-(--color-accent)" />
					{field.label}
				</label>
			);
		case "list":
			return <ListInput field={field} value={value as Row[]} onChange={onChange} />;
	}
}
