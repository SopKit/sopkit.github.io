"use client";

import { ToolField } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { chosenNames, sameName, toggleName } from "@/lib/csv/column-choice";

export const SELECT_CLASS =
	"flex h-11 w-full rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) px-3 py-2 text-base sm:text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** With more columns than this a wall of buttons would hide the rest of the form; the names can still be typed. */
const MOST_BUTTONS = 60;

/** One column of the visitor's own table. */
export function ColumnSelect({ id, label, names, value, isOptional, onChange }: { id: string; label: string; names: string[]; value: string; isOptional: boolean; onChange: (name: string) => void }) {
	const chosen = names.find((name) => sameName(name, value)) ?? "";
	return (
		<ToolField label={label} htmlFor={id}>
			<select id={id} value={chosen} onChange={(event) => onChange(event.target.value)} className={SELECT_CLASS}>
				{(isOptional || !chosen) && <option value="">{isOptional ? "None" : "Choose a column"}</option>}
				{names.map((name) => (
					<option key={name} value={name}>
						{name}
					</option>
				))}
			</select>
		</ToolField>
	);
}

/** Buttons that put names of the visitor's own table into the list above them, or take them out. */
export function ColumnList({ label, names, value, onChange }: { label: string; names: string[]; value: string; onChange: (value: string) => void }) {
	if (names.length > MOST_BUTTONS) return <p className="text-xs text-muted-foreground">Your table has {names.length} columns. Type the names you need.</p>;
	const chosen = chosenNames(value, names);
	return (
		<div role="group" aria-label={`Columns of your table: ${label}`} className="flex flex-wrap gap-2">
			{names.map((name) => {
				const isChosen = chosen.some((item) => sameName(item, name));
				return (
					<Button key={name} type="button" size="sm" variant={isChosen ? "default" : "outline"} aria-pressed={isChosen} onClick={() => onChange(toggleName(value, name, names))}>
						{name.length > 40 ? `${name.slice(0, 39)}…` : name}
					</Button>
				);
			})}
		</div>
	);
}
