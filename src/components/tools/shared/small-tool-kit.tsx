"use client";

/** Parts shared by the date, random and network lookup tools: a labelled choice, a switch row, a fact list and a copy button. */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { ToolField } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export function Choice<T extends string>({ id, label, value, onChange, options, hint, className }: {
	id: string;
	label: string;
	value: T;
	onChange: (value: NoInfer<T>) => void;
	options: { value: NoInfer<T>; label: string }[];
	hint?: ReactNode;
	className?: string;
}) {
	return (
		<ToolField label={label} fieldId={id} hint={hint} className={className}>
			<Select value={value} onValueChange={(v) => onChange(v as T)}>
				<SelectTrigger id={id} className="h-11 w-full">
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					{options.map((o) => (
						<SelectItem key={o.value} value={o.value}>
							{o.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</ToolField>
	);
}

export function SwitchRow({ id, label, hint, checked, onChange }: { id: string; label: string; hint?: string; checked: boolean; onChange: (on: boolean) => void }) {
	return (
		<div className="flex items-start justify-between gap-4">
			<div>
				<Label htmlFor={id}>{label}</Label>
				{hint && <p className="text-xs text-(--color-text-secondary)">{hint}</p>}
			</div>
			<Switch id={id} checked={checked} onCheckedChange={onChange} />
		</div>
	);
}

/** Label and value pairs, one per line. Rows without a value are left out. */
export function Facts({ rows, className }: { rows: readonly (readonly [string, ReactNode] | null)[]; className?: string }) {
	return (
		<dl className={cn("text-sm", className)}>
			{rows.map(
				(row) =>
					row &&
					row[1] !== "" &&
					row[1] != null && (
						<div key={row[0]} className="flex flex-wrap justify-between gap-x-4 gap-y-0.5 border-t border-(--color-border) py-2 first:border-t-0">
							<dt className="text-(--color-text-secondary)">{row[0]}</dt>
							<dd className="min-w-0 font-medium [overflow-wrap:anywhere]">{row[1]}</dd>
						</div>
					),
			)}
		</dl>
	);
}

export function CopyButton({ text, label = "Copy", what }: { text: string; label?: string; /** Read out after the label when several copy buttons share a page. */ what?: string }) {
	const [state, setState] = useState<"idle" | "done" | "failed">("idle");
	const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
	useEffect(() => () => clearTimeout(timer.current), []);

	const copy = async () => {
		clearTimeout(timer.current);
		try {
			await navigator.clipboard.writeText(text);
			setState("done");
		} catch {
			setState("failed");
		}
		timer.current = setTimeout(() => setState("idle"), 2500);
	};
	const shown = state === "done" ? "Copied" : state === "failed" ? "Copy blocked" : label;

	return (
		<>
			<Button type="button" variant="outline" size="sm" onClick={() => void copy()} disabled={!text} aria-label={what && state === "idle" ? `${label} ${what}` : shown} className="min-h-9 shrink-0">
				{state === "done" ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
				{shown}
			</Button>
			<span role="status" className="sr-only">
				{state === "done" ? "Copied" : state === "failed" ? "The browser blocked copying. Select the text and copy it by hand." : ""}
			</span>
		</>
	);
}

export function ErrorText({ children }: { children: ReactNode }) {
	return (
		<p role="alert" className="text-sm font-medium text-(--color-text-error)">
			{children}
		</p>
	);
}
