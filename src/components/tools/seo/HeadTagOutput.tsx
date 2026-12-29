"use client";

import { Check, Copy } from "lucide-react";
import { ToolField, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useCopyFeedback } from "@/hooks/useToolStorage";
import type { Advice } from "@/lib/seo-tools/head-tags";

export function CopyButton({ text, label = "Copy", disabled }: { text: string; label?: string; disabled?: boolean }) {
	const { copied, copy } = useCopyFeedback(2000);
	return (
		<Button type="button" variant="outline" disabled={disabled || !text} onClick={() => void copy(text)}>
			{copied ? <Check aria-hidden="true" className="h-4 w-4" /> : <Copy aria-hidden="true" className="h-4 w-4" />}
			<span aria-live="polite">{copied ? "Copied" : label}</span>
		</Button>
	);
}

/** Generated code with a copy button. Long lines wrap, so nothing scrolls sideways on a phone. */
export function CodeOutput({ title, subtitle, code, empty, copyLabel }: { title: string; subtitle?: string; code: string; empty: string; copyLabel?: string }) {
	return (
		<section aria-label={title} className="space-y-3">
			<ToolSectionTitle title={title} subtitle={subtitle} />
			{code ? (
				<pre
					// biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable region must be reachable by keyboard
					tabIndex={0}
					className="max-h-[32rem] overflow-auto whitespace-pre-wrap break-words rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) p-4 font-mono text-xs leading-relaxed text-(--color-text-primary) sm:text-sm"
				>
					{code}
				</pre>
			) : (
				<p className="text-sm text-(--color-text-secondary)">{empty}</p>
			)}
			<CopyButton text={code} label={copyLabel ?? "Copy code"} />
		</section>
	);
}

export function AdviceList({ advice }: { advice: Advice }) {
	if (!advice.fix.length && !advice.check.length) return null;
	return (
		<div className="space-y-3 text-sm">
			{advice.fix.length > 0 && (
				<div role="alert">
					<p className="font-semibold text-(--color-text-error)">To fix</p>
					<ul className="ml-5 list-disc space-y-1">
						{advice.fix.map((line) => (
							<li key={line}>{line}</li>
						))}
					</ul>
				</div>
			)}
			{advice.check.length > 0 && (
				<div>
					<p className="font-semibold">Worth checking</p>
					<ul className="ml-5 list-disc space-y-1">
						{advice.check.map((line) => (
							<li key={line}>{line}</li>
						))}
					</ul>
				</div>
			)}
		</div>
	);
}

export function PickField({ id, label, value, onChange, options, hint }: { id: string; label: string; value: string; onChange: (value: string) => void; options: { value: string; label: string }[]; hint?: string }) {
	return (
		<ToolField label={label} fieldId={id} hint={hint}>
			<Select value={value} onValueChange={onChange}>
				<SelectTrigger id={id} aria-label={label} className="w-full">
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
	);
}

export function SwitchRow({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (checked: boolean) => void }) {
	return (
		<div className="flex min-h-11 items-center justify-between gap-3">
			<Label htmlFor={id} className="cursor-pointer">
				{label}
			</Label>
			<Switch id={id} checked={checked} onCheckedChange={onChange} />
		</div>
	);
}
