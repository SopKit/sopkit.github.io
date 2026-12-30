"use client";

import { useId, type ReactNode } from "react";
import { Copy, Download, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ToolField, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

/** Lists and code are not prose. Astryx names the spell-check switch `hasSpellCheck`. */
const PLAIN_TYPING = { spellCheck: false, hasSpellCheck: false, autoCapitalize: "off", autoCorrect: "off" };

const whole = new Intl.NumberFormat("en-US");
export const formatCount = (count: number, noun: string) => `${whole.format(count)} ${noun}${count === 1 ? "" : "s"}`;

interface TextInputPanelProps {
	title: string;
	/** Accessible name of the text box. */
	label: string;
	value: string;
	onChange: (value: string) => void;
	/** Example shown at first; the first click selects it so that a paste replaces it. */
	sample: string;
	placeholder: string;
	/** Line under the box, e.g. "12 lines". */
	summary?: ReactNode;
	children?: ReactNode;
}

/** Large text box plus the tool's own options underneath. */
export function TextInputPanel({ title, label, value, onChange, sample, placeholder, summary, children }: TextInputPanelProps) {
	return (
		<ToolPanel>
			<div className="flex items-center justify-between gap-3">
				<ToolSectionTitle title={title} />
				<Button type="button" variant="ghost" size="sm" onClick={() => onChange("")} disabled={!value}>
					<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
				</Button>
			</div>
			<div className="space-y-2">
				<Textarea
					{...PLAIN_TYPING}
					aria-label={label}
					placeholder={placeholder}
					value={value}
					onChange={(event) => onChange(event.target.value)}
					onFocus={(event) => {
						if (event.target.value === sample) event.target.select();
					}}
					className="min-h-[180px] font-mono"
				/>
				{summary && <p className="text-xs text-(--color-text-secondary)">{summary}</p>}
			</div>
			{children}
		</ToolPanel>
	);
}

interface TextResultPanelProps {
	title: string;
	label: string;
	value: string;
	fileName: string;
	/** Counts, announced to screen readers when they change. */
	summary: ReactNode;
	children?: ReactNode;
	placeholder?: string;
}

/** Read-only result with copy and download. */
export function TextResultPanel({ title, label, value, fileName, summary, children, placeholder }: TextResultPanelProps) {
	const copy = async () => {
		try {
			await navigator.clipboard.writeText(value);
			toast.success("Copied");
		} catch {
			toast.error("The browser blocked copying. Select the text and press Ctrl+C or Cmd+C.");
		}
	};
	const download = () => {
		const url = URL.createObjectURL(new Blob([value], { type: "text/plain;charset=utf-8" }));
		const link = document.createElement("a");
		link.href = url;
		link.download = fileName;
		document.body.append(link);
		link.click();
		link.remove();
		setTimeout(() => URL.revokeObjectURL(url), 10_000);
	};
	return (
		<ToolPanel>
			<div className="flex flex-wrap items-center justify-between gap-3">
				<ToolSectionTitle title={title} />
				<div className="flex flex-wrap gap-2">
					<Button type="button" size="sm" onClick={copy} disabled={!value}>
						<Copy className="h-4 w-4" aria-hidden="true" /> Copy
					</Button>
					<Button type="button" variant="outline" size="sm" onClick={download} disabled={!value}>
						<Download className="h-4 w-4" aria-hidden="true" /> Download
					</Button>
				</div>
			</div>
			<p role="status" aria-live="polite" className="text-sm">
				{summary}
			</p>
			{children}
			<Textarea
				{...PLAIN_TYPING}
				readOnly
				aria-label={label}
				placeholder={placeholder}
				value={value}
				className="min-h-[180px] font-mono"
			/>
		</ToolPanel>
	);
}

interface OptionSwitchProps {
	label: string;
	checked: boolean;
	onChange: (checked: boolean) => void;
	disabled?: boolean;
}

export function OptionSwitch({ label, checked, onChange, disabled }: OptionSwitchProps) {
	const id = useId();
	return (
		<div className="flex min-h-11 items-center justify-between gap-3 rounded-lg border border-(--color-border) px-3 py-2">
			<Label htmlFor={id} className="cursor-pointer leading-snug">
				{label}
			</Label>
			<Switch id={id} checked={checked} onCheckedChange={onChange} disabled={disabled} />
		</div>
	);
}

interface OptionSelectProps<T extends string> {
	label: string;
	value: T;
	onChange: (value: NoInfer<T>) => void;
	options: readonly { value: NoInfer<T>; label: string }[];
	disabled?: boolean;
}

export function OptionSelect<T extends string>({ label, value, onChange, options, disabled }: OptionSelectProps<T>) {
	const id = useId();
	return (
		<ToolField label={label} fieldId={id}>
			<Select value={value} onValueChange={(next) => onChange(next as T)} disabled={disabled}>
				<SelectTrigger id={id} className="w-full h-11">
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
