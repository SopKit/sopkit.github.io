"use client";

import { Switch as AstryxSwitch, type SwitchProps as AstryxSwitchProps } from "@astryxdesign/core/Switch";
import * as React from "react";

import { useControlName } from "./use-control-name";

interface SwitchProps {
	checked?: boolean;
	defaultChecked?: boolean;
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
 * Astryx Switch keeping the `checked`/`onCheckedChange` contract. Astryx owns
 * the input id, so the caller `id` is applied to the input via ref to keep
 * external `<Label htmlFor>` associations working. That detaches Astryx's own
 * hidden label, and extra props land on its wrapper, so `aria-label` is written
 * to the input the same way.
 */
function Switch({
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
}: SwitchProps) {
	const [inner, setInner] = React.useState(defaultChecked);
	const isOn = checked ?? inner;

	const inputRef = React.useRef<HTMLInputElement>(null);
	const accessibleName = useControlName(inputRef, ariaLabel, "Toggle");

	React.useLayoutEffect(() => {
		if (id && inputRef.current) inputRef.current.id = id;
	}, [id]);
	React.useLayoutEffect(() => {
		if (accessibleName) inputRef.current?.setAttribute("aria-label", accessibleName);
		else inputRef.current?.removeAttribute("aria-label");
	}, [accessibleName]);

	const switchProps = {
		"data-slot": "switch",
		ref: inputRef,
		label: "",
		"aria-labelledby": ariaLabelledBy,
		"aria-describedby": ariaDescribedBy,
		isLabelHidden: true,
		value: isOn,
		onChange: (next: boolean) => {
			if (checked === undefined) setInner(next);
			onCheckedChange?.(next);
		},
		isDisabled: disabled,
		isRequired: required,
		htmlName: name,
		className,
	} as unknown as AstryxSwitchProps;

	return <AstryxSwitch {...switchProps} />;
}

export { Switch };
