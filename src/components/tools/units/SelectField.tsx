"use client";

import type { CSSProperties } from "react";
import { ToolField } from "@/components/tools/shared/design-system";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface SelectFieldProps {
	id: string;
	label: string;
	value: string;
	options: { value: string; label: string }[];
	onChange: (value: string) => void;
	className?: string;
}

// The Astryx selector is 36 px tall at most. Match the 44 px of the text fields beside it.
const FIELD_HEIGHT = { "--size-element-lg": "44px" } as CSSProperties;

/** Labeled full-width drop-down for the unit and screen tools. */
export function SelectField({ id, label, value, options, onChange, className }: SelectFieldProps) {
	return (
		<div className={`min-w-0 ${className ?? ""}`} style={FIELD_HEIGHT}>
			<ToolField label={label} fieldId={id}>
				<Select value={value} onValueChange={onChange}>
					<SelectTrigger id={id} className="h-11 w-full">
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						{options.map((option) => (
							<SelectItem key={option.value} value={option.value}>
								{option.label}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</ToolField>
		</div>
	);
}
