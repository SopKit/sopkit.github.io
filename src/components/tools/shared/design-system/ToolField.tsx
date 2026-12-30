import * as React from "react";
import { Field } from "@astryxdesign/core/Field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { DS } from "./tokens";

interface ToolFieldProps
	extends React.InputHTMLAttributes<HTMLInputElement> {
	/** Visible field label. */
	label: string;
	/** Passed to both Label htmlFor and Input id. If omitted, a unique ID is generated. */
	fieldId?: string;
	/** Alias for fieldId for compatibility. */
	htmlFor?: string;
	/** Optional helper text or hint beneath the input. */
	hint?: React.ReactNode;
	/** Validation message; rendered with role="alert" and wired via aria-describedby/aria-invalid. */
	error?: React.ReactNode;
	children?: React.ReactNode;
}

/** True when the control inside a wrapper already carries the id the label points at. */
export function holdsId(node: React.ReactNode, id: string): boolean {
	return React.Children.toArray(node).some((child) => {
		if (!React.isValidElement(child)) return false;
		const props = child.props as { id?: string; children?: React.ReactNode };
		return props.id === id || holdsId(props.children, id);
	});
}

/**
 * Canonical labeled input row built on the Astryx `Field` (label, required /
 * optional markers, `htmlFor` wiring) over the shared `Input` adapter or a
 * custom control. Use for every numeric/text setting inside tool panels so all
 * tools share one field look.
 */
export function ToolField({
	label,
	fieldId,
	htmlFor,
	id,
	hint,
	error,
	children,
	className,
	...inputProps
}: ToolFieldProps) {
	const reactId = React.useId();
	const resolvedId = htmlFor || fieldId || id || reactId;
	const hintId = hint ? `${resolvedId}-hint` : undefined;
	const errorId = error ? `${resolvedId}-error` : undefined;
	const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;
	// Custom controls (select/textarea/button) must carry the id the Astryx
	// Field label points at, plus described-by/invalid wiring. A wrapper whose
	// input already has that id is left alone: the id would be there twice.
	const control =
		children == null
			? null
			: React.isValidElement(children) &&
				  !holdsId((children.props as { children?: React.ReactNode }).children, resolvedId)
				? React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
						id: (children.props as { id?: string }).id ?? resolvedId,
						"aria-describedby":
							(children.props as { "aria-describedby"?: string })["aria-describedby"] ?? describedBy,
						"aria-invalid":
							(children.props as { "aria-invalid"?: boolean })["aria-invalid"] ?? (error ? true : undefined),
					})
				: children;

	return (
		<div className={cn(DS.field.wrapper, className)}>
			<Field label={label} inputID={resolvedId} isDisabled={inputProps.disabled}>
				{control ?? (
					<Input
						id={resolvedId}
						aria-describedby={describedBy}
						aria-invalid={error ? true : undefined}
						className={DS.field.input}
						{...inputProps}
					/>
				)}
			</Field>
			{error && (
				<p id={errorId} role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300 mt-1">
					{error}
				</p>
			)}
			{hint && (
				<p id={hintId} className="text-xs text-(--color-text-secondary) mt-1">
					{hint}
				</p>
			)}
		</div>
	);
}
