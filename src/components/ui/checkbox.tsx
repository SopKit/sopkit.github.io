"use client";

import {
	CheckboxInput,
	type CheckboxInputProps,
} from "@astryxdesign/core/CheckboxInput";
import * as React from "react";

import { useControlName } from "./use-control-name";

type CheckedState = boolean | "indeterminate";

interface CheckboxProps {
	checked?: CheckedState;
	defaultChecked?: CheckedState;
	onCheckedChange?: (checked: boolean) => void;
	disabled?: boolean;
	required?: boolean;
	id?: string;
	name?: string;
	className?: string;
	"aria-label"?: string;
	"aria-labelledby"?: string;
	"aria-describedby"?: string;
}

/**
 * Astryx CheckboxInput keeping the `checked`/`onCheckedChange` contract. The
 * name goes on the input itself: Astryx's visually hidden label stays empty,
 * because inside a caller's `<label>` its text would be read a second time.
 */
function Checkbox({
	checked,
	defaultChecked = false,
	onCheckedChange,
	disabled,
	required,
	id,
	name,
	className,
	"aria-label": ariaLabel,
	"aria-labelledby": ariaLabelledBy,
	"aria-describedby": ariaDescribedBy,
}: CheckboxProps) {
	const [inner, setInner] = React.useState<CheckedState>(defaultChecked);
	const value = checked ?? inner;
	const inputRef = React.useRef<HTMLInputElement>(null);
	const accessibleName = useControlName(inputRef, ariaLabel, "Checkbox");

	const checkboxProps = {
		"data-slot": "checkbox",
		ref: inputRef,
		id,
		label: "",
		"aria-label": accessibleName,
		"aria-labelledby": ariaLabelledBy,
		"aria-describedby": ariaDescribedBy,
		isLabelHidden: true,
		value,
		onChange: (next: boolean) => {
			if (checked === undefined) setInner(next);
			onCheckedChange?.(next);
		},
		isDisabled: disabled,
		isRequired: required,
		htmlName: name,
		className,
	} as unknown as CheckboxInputProps;

	return <CheckboxInput {...checkboxProps} />;
}

export { Checkbox };
