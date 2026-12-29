"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { ToolField } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * A password input with a button that shows what was typed. The browser is
 * asked not to offer saving it, and not to send it to an online spell checker.
 * The row has its own id, because ToolField would give it the one of the input.
 */
export default function SecretField({ id, label, value, onChange, hint, onEnter, placeholder }: {
	id: string;
	label: string;
	value: string;
	onChange: (value: string) => void;
	hint?: string;
	onEnter?: () => void;
	placeholder?: string;
}) {
	const [isShown, setIsShown] = useState(false);
	return (
		<ToolField label={label} fieldId={id} hint={hint}>
			<div id={`${id}-row`} className="flex items-center gap-2">
				<Input
					id={id}
					type={isShown ? "text" : "password"}
					value={value}
					onChange={(event) => onChange(event.target.value)}
					onKeyDown={(event) => {
						if (event.key !== "Enter" || event.nativeEvent.isComposing || !onEnter) return;
						event.preventDefault();
						onEnter();
					}}
					placeholder={placeholder}
					autoComplete="off"
					autoCapitalize="none"
					autoCorrect="off"
					spellCheck={false}
					aria-describedby={hint ? `${id}-hint` : undefined}
					className="h-11 min-h-11 min-w-0 flex-1 text-base sm:text-sm"
				/>
				<Button type="button" variant="outline" className="h-11 shrink-0" onClick={() => setIsShown((shown) => !shown)} aria-pressed={isShown} aria-label={isShown ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}>
					{isShown ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
				</Button>
			</div>
		</ToolField>
	);
}
