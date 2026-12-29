"use client";

import { Trash2 } from "lucide-react";
import { type ReactNode, useId, useState } from "react";
import { ToolDropzone, ToolField, ToolFileBar } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { chosenFormat, formatOf, type Photo, type SaveChoice, sizeText } from "./photo-io";

export const SELECT_CLASS =
	"block h-11 w-full rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) px-3 text-base sm:text-sm text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-(--color-accent)";

export function ErrorText({ children }: { children: ReactNode }) {
	return children ? (
		<p role="alert" className="break-words text-sm text-(--color-text-error)">
			{children}
		</p>
	) : null;
}

/** Upload area until a photo is open, then its name and size with a button to take another one. */
export function PhotoOpener({
	photo,
	isLoading,
	title,
	onFiles,
	onRemove,
}: {
	photo: Photo | null;
	isLoading: boolean;
	title: string;
	onFiles: (files: File[]) => void;
	onRemove: () => void;
}) {
	if (!photo) {
		return (
			<ToolDropzone
				title={isLoading ? "Opening the picture" : title}
				subtitle="JPG, PNG, WebP or HEIC, up to 64 million pixels"
				accept="image/*,.heic,.heif"
				onFiles={onFiles}
				disabled={isLoading}
			/>
		);
	}
	return (
		<ToolFileBar>
			<span className="min-w-0 break-all">
				<strong className="text-(--color-text-primary)">{photo.file.name}</strong> · {sizeText(photo)}
			</span>
			<Button type="button" variant="ghost" size="sm" onClick={onRemove}>
				<Trash2 aria-hidden="true" className="h-4 w-4" />
				Remove photo
			</Button>
		</ToolFileBar>
	);
}

export function RangeField({
	label,
	value,
	min,
	max,
	step = 1,
	unit = "",
	disabled,
	onChange,
}: {
	label: string;
	value: number;
	min: number;
	max: number;
	step?: number;
	unit?: string;
	disabled?: boolean;
	onChange: (value: number) => void;
}) {
	const id = useId();
	const shown = `${value}${unit}`;
	return (
		<div className="space-y-1">
			<label htmlFor={id} className="flex justify-between gap-3 text-sm font-medium">
				<span>{label}</span>
				<span className="tabular-nums text-(--color-text-secondary)">{shown}</span>
			</label>
			<input
				id={id}
				type="range"
				min={min}
				max={max}
				step={step}
				value={value}
				disabled={disabled}
				aria-valuetext={shown}
				onChange={(event) => onChange(Number(event.target.value))}
				className="h-8 w-full cursor-pointer accent-(--color-text-primary) disabled:opacity-50"
			/>
		</div>
	);
}

/** Whole-number field. What is typed counts as soon as it is a usable number; leaving the field shows the real value again. */
export function NumberField({
	label,
	value,
	min,
	max,
	hint,
	disabled,
	onChange,
}: {
	label: string;
	value: number;
	min: number;
	max: number;
	hint?: ReactNode;
	disabled?: boolean;
	onChange: (value: number) => void;
}) {
	const [draft, setDraft] = useState<string | null>(null);
	const isWrong = draft !== null && !(draft.trim() !== "" && Number(draft) >= min && Number(draft) <= max);
	return (
		<ToolField
			label={label}
			type="number"
			inputMode="numeric"
			min={min}
			max={max}
			step={1}
			disabled={disabled}
			value={draft ?? String(value)}
			hint={hint}
			error={isWrong ? `Enter ${min} to ${max}.` : undefined}
			onChange={(event) => {
				const text = event.target.value;
				setDraft(text);
				const next = Math.round(Number(text));
				if (text.trim() !== "" && next >= min && next <= max) onChange(next);
			}}
			onBlur={() => setDraft(null)}
		/>
	);
}

export function SelectField<T extends string>({
	label,
	value,
	options,
	hint,
	disabled,
	onChange,
}: {
	label: string;
	value: T;
	options: readonly (readonly [T, string])[];
	hint?: ReactNode;
	disabled?: boolean;
	onChange: (value: T) => void;
}) {
	return (
		<ToolField label={label} hint={hint}>
			<select value={value} disabled={disabled} onChange={(event) => onChange(event.target.value as T)} className={SELECT_CLASS}>
				{options.map(([key, text]) => (
					<option key={key} value={key}>
						{text}
					</option>
				))}
			</select>
		</ToolField>
	);
}

/** File type and quality of the saved picture. The type of the opened photo is kept unless another is picked. */
export function SaveOptions({
	file,
	choice,
	quality,
	onChoice,
	onQuality,
}: {
	file: File | null;
	choice: SaveChoice;
	quality: number;
	onChoice: (choice: SaveChoice) => void;
	onQuality: (quality: number) => void;
}) {
	const format = file ? chosenFormat(choice, file) : null;
	return (
		<>
			<SelectField
				label="Save as"
				value={choice}
				options={[
					["same", file ? `Same as original (${formatOf(file)})` : "Same as original"],
					["JPEG", "JPEG"],
					["PNG", "PNG"],
					["WebP", "WebP"],
				]}
				onChange={onChoice}
			/>
			{format !== "PNG" && <RangeField label="Quality" value={quality} min={40} max={100} unit="%" onChange={onQuality} />}
		</>
	);
}
