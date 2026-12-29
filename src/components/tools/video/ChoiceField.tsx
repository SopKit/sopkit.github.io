"use client";

import { ToolField } from "@/components/tools/shared/design-system";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface ChoiceFieldProps {
	id: string;
	label: string;
	value: string;
	onChange: (value: string) => void;
	/** Pairs of value and visible text. */
	options: readonly (readonly [string, string])[];
	hint?: string;
	disabled?: boolean;
}

/** A labelled list to choose from, for the audio and video tools. */
export default function ChoiceField({ id, label, value, onChange, options, hint, disabled }: ChoiceFieldProps) {
	return (
		<ToolField label={label} htmlFor={id} hint={hint} disabled={disabled}>
			<Select value={value} onValueChange={onChange} disabled={disabled}>
				<SelectTrigger id={id} className="w-full">
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					{options.map(([key, text]) => (
						<SelectItem key={key} value={key}>
							{text}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</ToolField>
	);
}
