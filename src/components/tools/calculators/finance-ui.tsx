"use client";

// Form and result pieces shared by the loan, savings, tax and salary calculators.

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { ToolField, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { CURRENCIES, type CurrencyCode } from "@/lib/calculators/lumpsum";
import type { Reading } from "@/lib/calculators/finance-input";

/** Text field for an amount or a number. The reading supplies its message. */
export function MoneyField({
	label,
	value,
	onChange,
	reading,
	hint,
	className,
}: {
	label: string;
	value: string;
	onChange: (value: string) => void;
	reading: Reading;
	hint?: React.ReactNode;
	className?: string;
}) {
	return (
		<ToolField
			label={label}
			inputMode="decimal"
			autoComplete="off"
			value={value}
			onChange={(e) => onChange(e.target.value)}
			error={reading.error}
			hint={hint}
			className={className}
		/>
	);
}

export function Choice<T extends string>({
	id,
	label,
	value,
	onChange,
	options,
	hint,
	className,
}: {
	id: string;
	label: string;
	value: T;
	onChange: (value: NoInfer<T>) => void;
	options: { value: NoInfer<T>; label: string }[];
	hint?: React.ReactNode;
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

const CURRENCY_OPTIONS = (Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => ({ value: code, label: CURRENCIES[code].label }));

export function CurrencyChoice({ id, value, onChange, className }: { id: string; value: CurrencyCode; onChange: (value: CurrencyCode) => void; className?: string }) {
	return (
		<Choice
			id={id}
			label="Currency"
			value={value}
			onChange={onChange}
			options={CURRENCY_OPTIONS}
			hint="Changes the symbol and digit grouping only. Nothing is converted."
			className={className}
		/>
	);
}

/** Result panel. The headline is announced when it changes; the rows under it are not. */
export function ResultPanel({
	title = "Result",
	label,
	value,
	note,
	ready,
	children,
}: {
	title?: string;
	label: React.ReactNode;
	value: React.ReactNode;
	note?: React.ReactNode;
	/** False while a field holds something that cannot be used. */
	ready: boolean;
	children?: React.ReactNode;
}) {
	return (
		<ToolPanel>
			<ToolSectionTitle title={title} />
			<div role="status">
				{ready ? (
					<>
						<p className="text-sm text-(--color-text-secondary)">{label}</p>
						<p className="text-2xl font-semibold break-words">{value}</p>
						{note && <p className="text-sm text-(--color-text-secondary)">{note}</p>}
					</>
				) : (
					<p className="text-sm">Correct the marked fields to see the result.</p>
				)}
			</div>
			{ready && children}
		</ToolPanel>
	);
}

export interface ResultRow {
	label: string;
	value: React.ReactNode;
	strong?: boolean;
}

export function ResultRows({ rows }: { rows: ResultRow[] }) {
	return (
		<dl className="text-sm">
			{rows.map((row) => (
				<div key={row.label} className="flex items-baseline justify-between gap-4 border-t border-(--color-border) py-2">
					<dt className="text-(--color-text-secondary)">{row.label}</dt>
					<dd className={cn("text-right tabular-nums", row.strong && "font-semibold")}>{row.value}</dd>
				</div>
			))}
		</dl>
	);
}

/** Table that scrolls inside its own box on narrow screens. The first column holds the row names. */
export function DataTable({ label, head, rows, marked }: { label: string; head: string[]; rows: React.ReactNode[][]; marked?: number }) {
	return (
		<div
			role="region"
			aria-label={label}
			tabIndex={0}
			className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)"
		>
			<table className="w-full text-xs sm:text-sm">
				<thead>
					<tr className="text-(--color-text-secondary)">
						{head.map((h, i) => (
							<th key={h} scope="col" className={cn("py-2 pr-3 font-medium last:pr-0", i === 0 ? "text-left" : "text-right")}>
								{h}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{rows.map((cells, r) => (
						// Rows have no identity of their own and are always rebuilt together.
						<tr key={r} className={cn("border-t border-(--color-border)", marked === r && "font-semibold")}>
							{cells.map((cell, i) =>
								i === 0 ? (
									<th key={head[i]} scope="row" className={cn("py-1.5 pr-3 text-left", marked === r ? "font-semibold" : "font-normal")}>
										{cell}
									</th>
								) : (
									<td key={head[i]} className="py-1.5 pr-3 text-right tabular-nums whitespace-nowrap last:pr-0">
										{cell}
									</td>
								),
							)}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

export function SmallNote({ children, className }: { children: React.ReactNode; className?: string }) {
	return <p className={cn("text-xs leading-relaxed text-(--color-text-secondary)", className)}>{children}</p>;
}

/** Copies plain text and says whether it worked. */
export function CopyResult({ text }: { text: string }) {
	const [state, setState] = React.useState<"idle" | "copied" | "failed">("idle");
	const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
	React.useEffect(() => () => {
		if (timer.current) clearTimeout(timer.current);
	}, []);
	const copy = async () => {
		let next: "copied" | "failed" = "copied";
		try {
			await navigator.clipboard.writeText(text);
		} catch {
			next = "failed";
		}
		setState(next);
		if (timer.current) clearTimeout(timer.current);
		timer.current = setTimeout(() => setState("idle"), 4000);
	};
	return (
		<div className="space-y-1.5">
			<Button type="button" variant="outline" onClick={() => void copy()}>
				{state === "copied" ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
				Copy result
			</Button>
			<p role="status" className="text-xs text-(--color-text-secondary)">
				{state === "copied" && "Copied."}
				{state === "failed" && "Your browser blocked copying. Select the figures and copy them by hand."}
			</p>
		</div>
	);
}

