"use client";

import * as React from "react";

/** True when a label element with text (or a caller attribute) already names the control. */
function hasOwnName(control: HTMLInputElement): boolean {
	if (control.hasAttribute("aria-labelledby")) return true;
	return Array.from(control.labels ?? []).some((label) => Boolean(label.textContent?.trim()));
}

/**
 * Name of a checkbox or switch for `aria-label`. The caller's `aria-label` wins.
 * Without one, a `<label>` around or pointing at the control names it, and only a
 * control with no label at all gets the generic fallback, so nothing is read twice.
 * Checked after every commit because the label can appear later than the control.
 */
export function useControlName(
	inputRef: React.RefObject<HTMLInputElement | null>,
	ariaLabel: string | undefined,
	fallback: string,
): string | undefined {
	const [isUnnamed, setIsUnnamed] = React.useState(false);
	// eslint-disable-next-line react-hooks/exhaustive-deps -- runs every commit on purpose, and only sets a boolean
	React.useEffect(() => {
		const control = inputRef.current;
		if (control) setIsUnnamed(!hasOwnName(control));
	});
	return ariaLabel ?? (isUnnamed ? fallback : undefined);
}
