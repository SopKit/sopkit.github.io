"use client";

import * as React from "react";
import { ClipboardPaste, Plus, RotateCcw, Trash2 } from "lucide-react";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { DocumentOutput, LogoField } from "@/components/tools/business/DocumentSheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { PaperSize } from "@/lib/business/doc-model";
import {
	blankItem,
	buildDocument,
	DOC_KINDS,
	EXPENSE_CATEGORIES,
	HOUR_ROUNDING,
	initialDocState,
	isBill,
	parsePastedRows,
	type DocItem,
	type DocKind,
	type DocState,
	type HourRounding,
	type LineMode,
} from "@/lib/business/documents";
import { DOC_CURRENCIES, type DocCurrency } from "@/lib/business/money";

const SELECT_CLASS =
	"h-11 min-h-11 w-full min-w-0 rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) px-3 text-base sm:text-sm text-(--color-text-primary) outline-none focus-visible:border-(--color-accent) focus-visible:ring-2 focus-visible:ring-(--color-accent)/30";

const PASTE_HELP: Record<LineMode, string> = {
	priced: "One line per item: description, quantity, unit price. Copy the cells from a spreadsheet, or separate the values with | or a comma.",
	hours: "One line per entry: date (YYYY-MM-DD), description, time. Copy the cells from a spreadsheet, or separate the values with | or a comma. The date can be left out.",
	expense: "One line per expense: date (YYYY-MM-DD), description, amount. Copy the cells from a spreadsheet, or separate the values with | or a comma. The date can be left out.",
	packing: "One line per item: description, quantity ordered, quantity shipped. Copy the cells from a spreadsheet, or separate the values with | or a comma.",
};

export default function BusinessDocumentTool({ kind, toolId, heading }: { kind: DocKind; toolId: string; heading?: string }) {
	const config = DOC_KINDS[kind];
	const [state, setState] = React.useState<DocState>(() => ({ ...initialDocState(kind), ...(heading ? { heading } : {}) }));
	const [pasteOpen, setPasteOpen] = React.useState(false);
	const [pasted, setPasted] = React.useState("");
	const [pasteMessage, setPasteMessage] = React.useState("");

	// Dates come from the visitor's clock, so they are filled in after the page has loaded.
	React.useEffect(() => {
		const fresh = initialDocState(kind, new Date());
		setState((current) => ({
			...current,
			date: current.date || fresh.date,
			date2: current.date2 || fresh.date2,
			items: current.items.map((item) => ({ ...item, date: item.date || fresh.date })),
		}));
	}, [kind]);

	const set = <K extends keyof DocState>(key: K, value: DocState[K]) => setState((current) => ({ ...current, [key]: value }));
	const setExtra = (key: string, value: string) => setState((current) => ({ ...current, extras: { ...current.extras, [key]: value } }));
	const setItem = (id: number, part: Partial<DocItem>) =>
		setState((current) => ({ ...current, items: current.items.map((item) => (item.id === id ? { ...item, ...part } : item)) }));
	const addItems = (parts: Partial<DocItem>[], replace = false) =>
		setState((current) => {
			const kept = replace ? [] : current.items;
			const next = kept.reduce((max, item) => Math.max(max, item.id), 0) + 1;
			return { ...current, items: [...kept, ...parts.map((part, index) => blankItem(next + index, { ...part, date: part.date || current.date }))] };
		});

	const { model, totals, problems } = React.useMemo(() => buildDocument(state), [state]);
	const ready = state.date !== "";
	const bill = isBill(state);
	const priced = config.lines === "priced" || config.lines === "hours";
	const showDate2 = config.date2 && (kind !== "receipt" || bill);

	const usePasted = () => {
		const rows = parsePastedRows(pasted, config.lines);
		if (!rows.length) {
			setPasteMessage("No rows could be read. Check that every line has at least a description and one number.");
			return;
		}
		addItems(rows, true);
		setPasted("");
		setPasteOpen(false);
		setPasteMessage(`${rows.length} ${rows.length === 1 ? "row" : "rows"} added.`);
	};

	return (
		<ToolShell>
			<ToolPanel>
				<div className="flex flex-wrap items-start justify-between gap-3">
					<ToolSectionTitle title="Document details" />
					<Button
						type="button"
						variant="ghost"
						size="sm"
						onClick={() => {
							setState({ ...initialDocState(kind, new Date()), ...(heading ? { heading } : {}) });
							setPasteMessage("");
						}}
					>
						<RotateCcw className="h-4 w-4" aria-hidden="true" />
						Reset
					</Button>
				</div>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
					{config.headings.length > 1 && (
						<ToolField label="Document heading">
							<select className={SELECT_CLASS} value={state.heading} onChange={(e) => set("heading", e.target.value)}>
								{config.headings.map((option) => (
									<option key={option}>{option}</option>
								))}
							</select>
						</ToolField>
					)}
					<ToolField label={config.numberLabel} value={state.number} onChange={(e) => set("number", e.target.value)} />
					<ToolField label="Date" type="date" value={state.date} onChange={(e) => set("date", e.target.value)} />
					{showDate2 && <ToolField label={config.date2?.label ?? ""} type="date" value={state.date2} onChange={(e) => set("date2", e.target.value)} />}
					{config.extras.map((extra) => (
						<ToolField key={extra.key} label={extra.label} type={extra.type ?? "text"} value={state.extras[extra.key] ?? ""} onChange={(e) => setExtra(extra.key, e.target.value)}>
							{extra.options ? (
								<select className={SELECT_CLASS} value={state.extras[extra.key]} onChange={(e) => setExtra(extra.key, e.target.value)}>
									{extra.options.map((option) => (
										<option key={option}>{option}</option>
									))}
								</select>
							) : undefined}
						</ToolField>
					))}
				</div>
			</ToolPanel>

			<ToolPanel>
				<div className="grid grid-cols-1 gap-6 md:grid-cols-2">
					<div className="space-y-4">
						<ToolSectionTitle title={config.from.label || "Your details"} />
						<ToolField label="Name" value={state.fromName} onChange={(e) => set("fromName", e.target.value)} />
						<ToolField label={kind === "expense-report" ? "Department or employee ID" : "Address and contact"}>
							<Textarea rows={3} value={state.fromDetails} onChange={(e) => set("fromDetails", e.target.value)} />
						</ToolField>
					</div>
					<div className="space-y-4">
						<ToolSectionTitle title={bill ? "Bill to" : config.to.label} />
						<ToolField label={kind === "receipt" ? "Customer name (optional)" : kind === "expense-report" ? "Department or person" : config.to.name} value={state.toName} onChange={(e) => set("toName", e.target.value)} />
						<ToolField label="Their address and contact">
							<Textarea rows={3} value={state.toDetails} onChange={(e) => set("toDetails", e.target.value)} />
						</ToolField>
					</div>
					{config.other && (
						<ToolField label={`${config.other} (only if different)`} className="md:col-span-2">
							<Textarea rows={2} value={state.other} onChange={(e) => set("other", e.target.value)} />
						</ToolField>
					)}
				</div>
				<LogoField logo={state.logo} onChange={(logo) => set("logo", logo)} />
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle title={config.lines === "hours" ? "Time entries" : config.lines === "expense" ? "Expenses" : "Items"} />
				{config.lines === "hours" && (
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<ToolField label={`Hourly rate (${state.currency})`} inputMode="decimal" value={state.hourlyRate} onChange={(e) => set("hourlyRate", e.target.value)} />
						<ToolField label="Round each entry">
							<select className={SELECT_CLASS} value={state.hourRounding} onChange={(e) => set("hourRounding", e.target.value as HourRounding)}>
								{HOUR_ROUNDING.map((option) => (
									<option key={option.value} value={option.value}>
										{option.label}
									</option>
								))}
							</select>
						</ToolField>
					</div>
				)}
				<ul className="space-y-4">
					{state.items.map((item, index) => (
						<li key={item.id} className="rounded-xl border border-(--color-border) p-3 sm:p-4">
							<fieldset className="min-w-0">
								<legend className="sr-only">Line {index + 1}</legend>
								<LineFields item={item} mode={config.lines} codeLabel={config.codeLabel} currency={state.currency} onChange={(part) => setItem(item.id, part)} />
								<div className="mt-2 flex items-center justify-between gap-3 text-sm text-(--color-text-secondary)">
									<span className="tabular-nums">
										{config.lines === "priced" ? `Line ${index + 1}: ${model.items.rows[index]?.slice(-1)[0] ?? ""}` : config.lines === "hours" ? `Line ${index + 1}: ${model.items.rows[index]?.[2] ?? ""} h, ${model.items.rows[index]?.[4] ?? ""}` : `Line ${index + 1}`}
									</span>
									<Button
										type="button"
										variant="ghost"
										size="sm"
										className="shrink-0"
										disabled={state.items.length <= 1}
										aria-label={`Remove line ${index + 1}`}
										onClick={() => setState((current) => ({ ...current, items: current.items.filter((other) => other.id !== item.id) }))}
									>
										<Trash2 className="h-4 w-4" aria-hidden="true" />
										Remove
									</Button>
								</div>
							</fieldset>
						</li>
					))}
				</ul>
				<div className="flex flex-wrap items-center gap-3">
					<Button type="button" variant="outline" onClick={() => addItems([{}])}>
						<Plus className="h-4 w-4" aria-hidden="true" />
						Add line
					</Button>
					<Button type="button" variant="ghost" aria-expanded={pasteOpen} onClick={() => setPasteOpen((open) => !open)}>
						<ClipboardPaste className="h-4 w-4" aria-hidden="true" />
						Paste rows
					</Button>
					<p role="status" className="text-sm text-(--color-text-secondary) empty:hidden">
						{pasteMessage}
					</p>
				</div>
				{pasteOpen && (
					<div className="space-y-3">
						<ToolField label="Rows to paste" hint={`${PASTE_HELP[config.lines]} Pasted rows replace the lines above.`}>
							<Textarea rows={5} value={pasted} onChange={(e) => setPasted(e.target.value)} className="font-mono text-sm" />
						</ToolField>
						<Button type="button" variant="outline" disabled={!pasted.trim()} onClick={usePasted}>
							Use these rows
						</Button>
					</div>
				)}
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle title={config.lines === "packing" ? "Note and paper size" : "Totals and notes"} />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
					{config.lines !== "packing" && (
						<ToolField label="Currency">
							<select className={SELECT_CLASS} value={state.currency} onChange={(e) => set("currency", e.target.value as DocCurrency)}>
								{DOC_CURRENCIES.map((code) => (
									<option key={code}>{code}</option>
								))}
							</select>
						</ToolField>
					)}
					{priced && (
						<>
							<ToolField label="Discount (%)" inputMode="decimal" placeholder="0" value={state.discount} onChange={(e) => set("discount", e.target.value)} />
							<ToolField label="Tax name" value={state.taxName} onChange={(e) => set("taxName", e.target.value)} />
							<ToolField label={`${state.taxName.trim() || "Tax"} rate (%)`} inputMode="decimal" value={state.tax} onChange={(e) => set("tax", e.target.value)} />
						</>
					)}
					{config.charge && <ToolField label={`${config.charge} (${state.currency})`} inputMode="decimal" placeholder="0" value={state.charge} onChange={(e) => set("charge", e.target.value)} />}
					{config.paid && (
						<ToolField
							label={`${config.paid} (${state.currency})`}
							inputMode="decimal"
							placeholder={kind === "receipt" && !bill ? "Full amount" : "0"}
							value={state.paid}
							onChange={(e) => set("paid", e.target.value)}
						/>
					)}
					<ToolField label="Paper size">
						<select className={SELECT_CLASS} value={state.paper} onChange={(e) => set("paper", e.target.value as PaperSize)}>
							<option>A4</option>
							<option>Letter</option>
						</select>
					</ToolField>
				</div>
				<ToolField label={config.notesLabel}>
					<Textarea rows={3} value={state.notes} onChange={(e) => set("notes", e.target.value)} />
				</ToolField>
				{config.lines !== "packing" && (
					<p aria-live="polite" className="text-sm text-(--color-text-secondary)">
						{model.totals.find((t) => t.strong)?.label ?? config.totalLabel}:{" "}
						<strong className="text-base text-(--color-text-primary)">{model.totals.find((t) => t.strong)?.value}</strong>
						{config.lines === "hours" && ` for ${totals.hours.toFixed(2)} hours`}
					</p>
				)}
			</ToolPanel>

			<DocumentOutput toolId={toolId} model={model} paper={state.paper} problems={ready ? problems : []} />
		</ToolShell>
	);
}

function LineFields({
	item,
	mode,
	codeLabel,
	currency,
	onChange,
}: {
	item: DocItem;
	mode: LineMode;
	codeLabel?: string;
	currency: string;
	onChange: (part: Partial<DocItem>) => void;
}) {
	const description = (
		<ToolField
			label="Description"
			className={mode === "priced" ? (codeLabel ? "col-span-2 sm:col-span-5" : "col-span-2 sm:col-span-7") : mode === "packing" ? "col-span-2 sm:col-span-5" : mode === "expense" ? "col-span-2 sm:col-span-4" : "col-span-2 sm:col-span-6"}
			value={item.description}
			onChange={(e) => onChange({ description: e.target.value })}
		/>
	);
	const code = codeLabel && (
		<ToolField label={codeLabel} className="col-span-2 sm:col-span-2" value={item.code} onChange={(e) => onChange({ code: e.target.value })} />
	);
	const date = <ToolField label="Date" type="date" className="col-span-1 sm:col-span-3" value={item.date} onChange={(e) => onChange({ date: e.target.value })} />;

	return (
		<div className="grid grid-cols-2 gap-3 sm:grid-cols-12">
			{mode === "priced" && (
				<>
					{description}
					{code}
					<ToolField label="Quantity" inputMode="decimal" className="sm:col-span-2" value={item.quantity} onChange={(e) => onChange({ quantity: e.target.value })} />
					<ToolField label={`Unit price (${currency})`} inputMode="decimal" className="sm:col-span-3" value={item.price} onChange={(e) => onChange({ price: e.target.value })} />
				</>
			)}
			{mode === "packing" && (
				<>
					{description}
					{code}
					<ToolField label="Ordered" inputMode="decimal" className="sm:col-span-2" value={item.ordered} onChange={(e) => onChange({ ordered: e.target.value })} />
					<ToolField label="Shipped" inputMode="decimal" className="sm:col-span-3" value={item.quantity} onChange={(e) => onChange({ quantity: e.target.value })} />
				</>
			)}
			{mode === "expense" && (
				<>
					{date}
					<ToolField label="Category" className="col-span-1 sm:col-span-3">
						<select className={SELECT_CLASS} value={item.category} onChange={(e) => onChange({ category: e.target.value })}>
							{EXPENSE_CATEGORIES.map((name) => (
								<option key={name}>{name}</option>
							))}
						</select>
					</ToolField>
					{description}
					<ToolField label={`Amount (${currency})`} inputMode="decimal" className="col-span-2 sm:col-span-2" value={item.price} onChange={(e) => onChange({ price: e.target.value })} />
				</>
			)}
			{mode === "hours" && (
				<>
					{date}
					{description}
					<ToolField
						label="Time worked"
						className="col-span-1 sm:col-span-3"
						placeholder="7:30"
						value={item.hours}
						onChange={(e) => onChange({ hours: e.target.value })}
					/>
				</>
			)}
		</div>
	);
}
