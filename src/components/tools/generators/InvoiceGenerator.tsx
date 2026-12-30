"use client";

import * as React from "react";
import { FolderOpen, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { DocumentOutput, LogoField } from "@/components/tools/business/DocumentSheet";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { docFileName, type PaperSize } from "@/lib/business/doc-model";
import {
	buildGstDocument,
	checkGstInvoice,
	computeGstInvoice,
	EXPORT_CODE,
	gstinProblem,
	GST_DOC_TYPES,
	GST_STATES,
	stateLabel,
	type GstDocType,
	type GstInvoiceState,
	type GstItem,
} from "@/lib/business/india-gst";
import { DOC_CURRENCIES, formatMoney, isoDate, type DocCurrency } from "@/lib/business/money";

const SELECT_CLASS =
	"h-11 min-h-11 w-full min-w-0 rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) px-3 text-base sm:text-sm text-(--color-text-primary) outline-none focus-visible:border-(--color-accent) focus-visible:ring-2 focus-visible:ring-(--color-accent)/30";

const TOOL_ID = "invoice-generator-india";

const SAMPLE: GstInvoiceState = {
	docType: "tax-invoice",
	number: "INV/26-27/001",
	date: "",
	dueDate: "",
	currency: "INR",
	logo: "",
	sellerName: "Your Business Name",
	sellerAddress: "Shop or office address, city, PIN code",
	sellerState: "27",
	sellerGstin: "",
	sellerContact: "email@example.com",
	buyerName: "Customer Name",
	buyerAddress: "Customer address, city, PIN code",
	buyerState: "27",
	buyerGstin: "",
	shipTo: "",
	placeOfSupply: "27",
	reverseCharge: false,
	exportUnderLut: true,
	items: [
		{ id: 1, description: "Website design", hsn: "998314", quantity: "1", unit: "", rate: "25000", gst: "18" },
		{ id: 2, description: "Printed brochure", hsn: "4901", quantity: "200", unit: "pcs", rate: "12", gst: "5" },
	],
	discount: "",
	discountMode: "percent",
	roundOff: true,
	bank: "Account name:\nAccount number:\nIFSC:",
	terms: "Please pay by the due date.",
};

const RATE_HINTS = ["0", "0.25", "3", "5", "18", "40"];

/** Keeps only known fields of the right type, so an old or edited file cannot break the page. */
function readSavedInvoice(text: string): GstInvoiceState | null {
	let raw: unknown;
	try {
		raw = JSON.parse(text);
	} catch {
		return null;
	}
	if (!raw || typeof raw !== "object" || !Array.isArray((raw as { items?: unknown }).items)) return null;
	const source = raw as Record<string, unknown>;
	const state: GstInvoiceState = { ...SAMPLE, bank: "", terms: "" };
	const target = state as unknown as Record<string, unknown>;
	for (const key of Object.keys(SAMPLE)) {
		if (key !== "items" && typeof source[key] === typeof target[key]) target[key] = source[key];
	}
	if (!GST_DOC_TYPES.some((t) => t.value === state.docType)) state.docType = "tax-invoice";
	if (!(DOC_CURRENCIES as readonly string[]).includes(state.currency)) state.currency = "INR";
	if (state.discountMode !== "amount") state.discountMode = "percent";
	for (const key of ["sellerState", "buyerState", "placeOfSupply"] as const) if (!stateLabel(state[key])) state[key] = "27";
	if (state.logo && !state.logo.startsWith("data:image/")) state.logo = "";
	const text1 = (value: unknown, fallback = "") => (typeof value === "string" || typeof value === "number" ? String(value) : fallback);
	state.items = (source.items as unknown[]).slice(0, 200).map((entry, index) => {
		const item = (entry && typeof entry === "object" ? entry : {}) as Record<string, unknown>;
		return {
			id: index + 1,
			description: text1(item.description),
			hsn: text1(item.hsn),
			quantity: text1(item.quantity, "1"),
			unit: text1(item.unit),
			rate: text1(item.rate, "0"),
			gst: text1(item.gst ?? item.taxRate, "18"),
		};
	});
	return state.items.length ? state : null;
}

export default function InvoiceGenerator() {
	const [state, setState] = React.useState<GstInvoiceState>(SAMPLE);
	const [paper, setPaper] = React.useState<PaperSize>("A4");
	const [fileMessage, setFileMessage] = React.useState("");
	const fileRef = React.useRef<HTMLInputElement>(null);

	// Dates come from the visitor's clock, so they are filled in after the page has loaded.
	React.useEffect(() => {
		const now = new Date();
		setState((current) => (current.date ? current : { ...current, date: isoDate(now), dueDate: isoDate(now, 15) }));
	}, []);

	const patch = (part: Partial<GstInvoiceState>) => setState((current) => ({ ...current, ...part }));
	const setItem = (id: number, part: Partial<GstItem>) =>
		setState((current) => ({ ...current, items: current.items.map((item) => (item.id === id ? { ...item, ...part } : item)) }));

	const { totals, model, problems } = React.useMemo(() => {
		const computed = computeGstInvoice(state);
		return { totals: computed, model: buildGstDocument(state, computed), problems: checkGstInvoice(state, computed) };
	}, [state]);

	const isTax = state.docType === "tax-invoice";
	const registered = state.docType !== "unregistered";
	const isExport = state.placeOfSupply === EXPORT_CODE;
	const money = (value: number) => formatMoney(value, state.currency);

	/** A typed GSTIN already says which state it belongs to. */
	const gstinState = (gstin: string) => (GST_STATES.some((s) => s.code === gstin.slice(0, 2)) ? gstin.slice(0, 2) : null);
	const setSellerGstin = (value: string) => {
		const gstin = value.toUpperCase().replace(/\s/g, "");
		const code = gstinState(gstin);
		patch({ sellerGstin: gstin, ...(code ? { sellerState: code } : {}) });
	};
	const setBuyerGstin = (value: string) => {
		const gstin = value.toUpperCase().replace(/\s/g, "");
		const code = gstinState(gstin);
		patch({ buyerGstin: gstin, ...(code ? { buyerState: code, placeOfSupply: code } : {}) });
	};

	const saveFile = () => {
		const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }));
		const link = document.createElement("a");
		link.href = url;
		link.download = `${docFileName("invoice", state.number)}.json`;
		document.body.append(link);
		link.click();
		link.remove();
		setTimeout(() => URL.revokeObjectURL(url), 5000);
		setFileMessage(`Saved ${link.download}. Open it here later to edit it or to start the next invoice.`);
	};

	const openFile = async (file: File | undefined) => {
		if (!file) return;
		const loaded = file.size < 10 * 1024 * 1024 ? readSavedInvoice(await file.text()) : null;
		if (loaded) setState(loaded);
		setFileMessage(loaded ? `Opened ${file.name}.` : `${file.name} is not an invoice file saved with this tool.`);
	};

	const sellerIssue = registered && state.sellerGstin.length === 15 ? gstinProblem(state.sellerGstin) : null;
	const buyerIssue = state.buyerGstin.length === 15 ? gstinProblem(state.buyerGstin) : null;

	return (
		<ToolShell>
			<ToolPanel>
				<div className="flex flex-wrap items-start justify-between gap-3">
					<ToolSectionTitle title="Invoice details" />
					<div className="flex flex-wrap gap-2">
						<Button type="button" variant="outline" size="sm" onClick={saveFile}>
							<Save className="h-4 w-4" aria-hidden="true" />
							Save draft file
						</Button>
						<Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
							<FolderOpen className="h-4 w-4" aria-hidden="true" />
							Open draft file
						</Button>
						<input
							ref={fileRef}
							type="file"
							accept=".json,application/json"
							className="hidden"
							tabIndex={-1}
							aria-label="Open a saved invoice draft"
							onChange={(e) => {
								void openFile(e.target.files?.[0]);
								e.target.value = "";
							}}
						/>
						<Button
							type="button"
							variant="ghost"
							size="sm"
							onClick={() => {
								const now = new Date();
								setState({ ...SAMPLE, date: isoDate(now), dueDate: isoDate(now, 15) });
								setFileMessage("");
							}}
						>
							<RotateCcw className="h-4 w-4" aria-hidden="true" />
							Reset
						</Button>
					</div>
				</div>
				<p role="status" className="text-sm text-(--color-text-secondary) empty:hidden">
					{fileMessage}
				</p>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
					<ToolField label="Document type" className="sm:col-span-2 md:col-span-1">
						<select className={SELECT_CLASS} value={state.docType} onChange={(e) => patch({ docType: e.target.value as GstDocType })}>
							{GST_DOC_TYPES.map((type) => (
								<option key={type.value} value={type.value}>
									{type.label}
								</option>
							))}
						</select>
					</ToolField>
					<ToolField label="Invoice number" maxLength={16} hint={`${state.number.length} of 16 characters`} value={state.number} onChange={(e) => patch({ number: e.target.value })} />
					<ToolField label="Currency">
						<select className={SELECT_CLASS} value={state.currency} onChange={(e) => patch({ currency: e.target.value as DocCurrency })}>
							{DOC_CURRENCIES.map((code) => (
								<option key={code}>{code}</option>
							))}
						</select>
					</ToolField>
					<ToolField label="Invoice date" type="date" value={state.date} onChange={(e) => patch({ date: e.target.value })} />
					<ToolField label="Due date (optional)" type="date" value={state.dueDate} onChange={(e) => patch({ dueDate: e.target.value })} />
					<ToolField label="Paper size">
						<select className={SELECT_CLASS} value={paper} onChange={(e) => setPaper(e.target.value as PaperSize)}>
							<option>A4</option>
							<option>Letter</option>
						</select>
					</ToolField>
				</div>
			</ToolPanel>

			<ToolPanel>
				<div className="grid grid-cols-1 gap-6 md:grid-cols-2">
					<div className="space-y-4">
						<ToolSectionTitle title="Your business" />
						<ToolField label="Business name" value={state.sellerName} onChange={(e) => patch({ sellerName: e.target.value })} />
						{registered && (
							<ToolField
								label="Your GSTIN"
								placeholder="15 characters"
								maxLength={18}
								autoCapitalize="characters"
								value={state.sellerGstin}
								error={sellerIssue ? `This GSTIN ${sellerIssue}.` : undefined}
								onChange={(e) => setSellerGstin(e.target.value)}
							/>
						)}
						<ToolField label="Your address">
							<Textarea rows={2} value={state.sellerAddress} onChange={(e) => patch({ sellerAddress: e.target.value })} />
						</ToolField>
						<StateSelect label="Your state" value={state.sellerState} onChange={(code) => patch({ sellerState: code })} />
						<ToolField label="Email or phone (optional)" value={state.sellerContact} onChange={(e) => patch({ sellerContact: e.target.value })} />
					</div>
					<div className="space-y-4">
						<ToolSectionTitle title="Customer" />
						<ToolField label="Customer name" value={state.buyerName} onChange={(e) => patch({ buyerName: e.target.value })} />
						<ToolField
							label="Customer GSTIN (if registered)"
							placeholder="Leave empty for a consumer"
							maxLength={18}
							autoCapitalize="characters"
							value={state.buyerGstin}
							error={buyerIssue ? `This GSTIN ${buyerIssue}.` : undefined}
							onChange={(e) => setBuyerGstin(e.target.value)}
						/>
						<ToolField label="Customer address">
							<Textarea rows={2} value={state.buyerAddress} onChange={(e) => patch({ buyerAddress: e.target.value })} />
						</ToolField>
						<StateSelect label="Customer's state" value={state.buyerState} allowExport onChange={(code) => patch({ buyerState: code, placeOfSupply: code })} />
						{isTax && (
							<StateSelect
								label="Place of supply"
								value={state.placeOfSupply}
								allowExport
								hint="Usually the customer's state. It decides between CGST + SGST and IGST."
								onChange={(code) => patch({ placeOfSupply: code })}
							/>
						)}
						<ToolField label="Delivery address (only if different)">
							<Textarea rows={2} value={state.shipTo} onChange={(e) => patch({ shipTo: e.target.value })} />
						</ToolField>
					</div>
				</div>
				<LogoField logo={state.logo} onChange={(logo) => patch({ logo })} />
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle
					title="Items"
					subtitle={isTax ? "Rates are before tax. The usual GST rates are 5%, 18% and 40%, with 3% for gold and jewellery." : "No GST is added to this type of document."}
				/>
				<datalist id="gst-rates">
					{RATE_HINTS.map((rate) => (
						<option key={rate} value={rate} />
					))}
				</datalist>
				<ul className="space-y-4">
					{state.items.map((item, index) => (
						<li key={item.id} className="rounded-xl border border-(--color-border) p-3 sm:p-4">
							<fieldset className="min-w-0">
								<legend className="sr-only">Line {index + 1}</legend>
								<div className="grid grid-cols-2 gap-3 sm:grid-cols-12">
									<ToolField label="Description" className="col-span-2 sm:col-span-8" value={item.description} onChange={(e) => setItem(item.id, { description: e.target.value })} />
									<ToolField
										label="HSN or SAC code"
										inputMode="numeric"
										className="col-span-2 sm:col-span-4"
										maxLength={8}
										value={item.hsn}
										onChange={(e) => setItem(item.id, { hsn: e.target.value })}
									/>
									<ToolField label="Quantity" inputMode="decimal" className="sm:col-span-3" value={item.quantity} onChange={(e) => setItem(item.id, { quantity: e.target.value })} />
									<ToolField label="Unit" placeholder="pcs, kg, hrs" className="sm:col-span-3" value={item.unit} onChange={(e) => setItem(item.id, { unit: e.target.value })} />
									<ToolField label={`Rate (${state.currency})`} inputMode="decimal" className="sm:col-span-3" value={item.rate} onChange={(e) => setItem(item.id, { rate: e.target.value })} />
									{isTax && (
										<ToolField label="GST (%)" inputMode="decimal" list="gst-rates" className="sm:col-span-3" value={item.gst} onChange={(e) => setItem(item.id, { gst: e.target.value })} />
									)}
								</div>
								<div className="mt-2 flex items-center justify-between gap-3 text-sm text-(--color-text-secondary)">
									<span className="tabular-nums">
										Line {index + 1}: {money(totals.lines[index]?.total ?? 0)}
										{totals.chargesTax ? " with GST" : ""}
									</span>
									<Button
										type="button"
										variant="ghost"
										size="sm"
										className="shrink-0"
										disabled={state.items.length <= 1}
										aria-label={`Remove line ${index + 1}`}
										onClick={() => patch({ items: state.items.filter((other) => other.id !== item.id) })}
									>
										<Trash2 className="h-4 w-4" aria-hidden="true" />
										Remove
									</Button>
								</div>
							</fieldset>
						</li>
					))}
				</ul>
				<Button
					type="button"
					variant="outline"
					onClick={() =>
						patch({
							items: [...state.items, { id: Math.max(...state.items.map((i) => i.id)) + 1, description: "", hsn: "", quantity: "1", unit: "", rate: "", gst: state.items[state.items.length - 1]?.gst ?? "18" }],
						})
					}
				>
					<Plus className="h-4 w-4" aria-hidden="true" />
					Add line
				</Button>
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle title="Totals and terms" />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<ToolField label="Discount before tax" inputMode="decimal" placeholder="0" value={state.discount} onChange={(e) => patch({ discount: e.target.value })} />
					<ToolField label="Discount is a">
						<select className={SELECT_CLASS} value={state.discountMode} onChange={(e) => patch({ discountMode: e.target.value as "percent" | "amount" })}>
							<option value="percent">Percentage of the invoice</option>
							<option value="amount">Fixed amount ({state.currency})</option>
						</select>
					</ToolField>
					<Toggle id="gst-round-off" label="Round the total to a whole rupee" checked={state.roundOff} onChange={(roundOff) => patch({ roundOff })} />
					{isTax && !isExport && (
						<Toggle id="gst-reverse" label="Tax payable on reverse charge" checked={state.reverseCharge} onChange={(reverseCharge) => patch({ reverseCharge })} />
					)}
					{isTax && isExport && (
						<Toggle id="gst-lut" label="Export under LUT or bond (no IGST charged)" checked={state.exportUnderLut} onChange={(exportUnderLut) => patch({ exportUnderLut })} />
					)}
				</div>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<ToolField label="Bank details">
						<Textarea rows={3} value={state.bank} onChange={(e) => patch({ bank: e.target.value })} />
					</ToolField>
					<ToolField label="Terms">
						<Textarea rows={3} value={state.terms} onChange={(e) => patch({ terms: e.target.value })} />
					</ToolField>
				</div>
				<p aria-live="polite" className="text-sm text-(--color-text-secondary)">
					Total payable: <strong className="text-base text-(--color-text-primary)">{money(totals.total)}</strong>
					{totals.chargesTax &&
						(totals.interState
							? `, including IGST ${money(totals.igst)}`
							: `, including CGST ${money(totals.cgst)} and ${totals.localTaxName} ${money(totals.sgst)}`)}
				</p>
			</ToolPanel>

			<DocumentOutput
				toolId={TOOL_ID}
				model={model}
				paper={paper}
				problems={state.date ? problems : []}
				blockOnProblems={false}
				problemsTitle={isTax ? "Still missing for a valid GST invoice" : "Check these points"}
			/>
		</ToolShell>
	);
}

function StateSelect({
	label,
	value,
	onChange,
	allowExport = false,
	hint,
}: {
	label: string;
	value: string;
	onChange: (code: string) => void;
	allowExport?: boolean;
	hint?: string;
}) {
	return (
		<ToolField label={label} hint={hint}>
			<select className={SELECT_CLASS} value={value} onChange={(e) => onChange(e.target.value)}>
				{GST_STATES.map((state) => (
					<option key={state.code} value={state.code}>
						{state.name} ({state.code})
					</option>
				))}
				{allowExport && <option value={EXPORT_CODE}>Outside India (export)</option>}
			</select>
		</ToolField>
	);
}

function Toggle({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (checked: boolean) => void }) {
	return (
		<div className="flex items-center justify-between gap-3 rounded-xl border border-(--color-border) px-3.5 py-2.5">
			<Label htmlFor={id}>{label}</Label>
			<Switch id={id} checked={checked} onCheckedChange={onChange} />
		</div>
	);
}
