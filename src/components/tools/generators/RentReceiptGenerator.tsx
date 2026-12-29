"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Printer } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { buildReceipts, checkRent, money, RECEIPT_CSS, RECEIPT_PRINT_CSS, receiptHtml, type PaymentMode, type ReceiptEvery, type RentInput } from "@/lib/business/rent-receipt";
import { printFrame } from "@/lib/files/print-frame";
import { CheckRow, ChoiceRow, ExampleButtons, TextRow, useToday } from "./writer-kit";

const EMPTY: RentInput = {
	tenant: "",
	landlord: "",
	pan: "",
	address: "",
	rent: "15000",
	from: "",
	to: "",
	every: 1,
	mode: "UPI or bank transfer",
	reference: "",
	currency: "INR",
	stampBox: true,
};

const EXAMPLE: Partial<RentInput> = {
	tenant: "Asha Rao",
	landlord: "Rakesh Mehta",
	pan: "ABCPE1234F",
	address: "Flat 402, Lake View Apartments, Baner, Pune 411045",
	rent: "18500",
};

const EVERY = [
	{ value: "1", label: "One for each month" },
	{ value: "3", label: "One for each quarter" },
	{ value: "6", label: "One for each half year" },
	{ value: "12", label: "One for the whole year" },
];
const MODES: { value: PaymentMode; label: string }[] = [
	{ value: "UPI or bank transfer", label: "UPI or bank transfer" },
	{ value: "Cheque", label: "Cheque" },
	{ value: "Cash", label: "Cash" },
];
const CURRENCIES = [
	{ value: "INR", label: "₹ Indian rupee" },
	{ value: "USD", label: "$ US dollar" },
	{ value: "GBP", label: "£ Pound sterling" },
	{ value: "EUR", label: "€ Euro" },
	{ value: "CAD", label: "CA$ Canadian dollar" },
	{ value: "AUD", label: "A$ Australian dollar" },
	{ value: "AED", label: "AED UAE dirham" },
];

const monthText = (index: number) => `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}`;

/** From April to the last finished month; in April, the financial year that just ended. */
function defaultMonths(today: string): { from: string; to: string } {
	const now = Number(today.slice(0, 4)) * 12 + Number(today.slice(5, 7)) - 1;
	const last = now - 1;
	const april = Math.floor((last - 3) / 12) * 12 + 3;
	return { from: monthText(april), to: monthText(last) };
}

export default function RentReceiptGenerator() {
	const { today } = useToday();
	const [form, setForm] = useState<RentInput>(EMPTY);
	const [index, setIndex] = useState(0);
	const set = <K extends keyof RentInput>(key: K) => (value: RentInput[K]) => setForm((current) => ({ ...current, [key]: value }));

	useEffect(() => {
		if (today) setForm((current) => (current.from || current.to ? current : { ...current, ...defaultMonths(today) }));
	}, [today]);

	const receipts = useMemo(() => buildReceipts(form), [form]);
	const { errors, notes } = checkRent(form, today);
	const isIndian = form.currency === "INR";
	const shown = Math.min(index, Math.max(0, receipts.length - 1));
	const current = receipts[shown];
	const total = receipts.reduce((sum, receipt) => sum + receipt.amount, 0);
	const pages = Math.ceil(receipts.length / 3);

	const print = () =>
		printFrame({
			title: `rent-receipts-${form.from}-to-${form.to}`,
			css: RECEIPT_PRINT_CSS,
			body: receipts.map((receipt) => receiptHtml(receipt, form)).join(""),
		});

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Who and where" />
						<ExampleButtons onExample={() => setForm((c) => ({ ...c, ...EXAMPLE }))} onClear={() => setForm({ ...EMPTY, ...(today ? defaultMonths(today) : {}) })} />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="Your name (tenant)" value={form.tenant} onChange={set("tenant")} autoComplete="name" />
							<TextRow label="Landlord's name" value={form.landlord} onChange={set("landlord")} hint="As on the rent agreement and PAN card" />
						</div>
						<TextRow label="Address of the rented property" value={form.address} onChange={set("address")} />
						<TextRow label={isIndian ? "Landlord's PAN" : "Landlord's tax ID (optional)"} value={form.pan} onChange={set("pan")} error={errors.pan} hint={isIndian ? "Needed for a tax claim when the rent is above ₹1,00,000 a year" : undefined} />
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Rent and months" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="Rent for one month" value={form.rent} onChange={set("rent")} inputMode="decimal" error={errors.rent} />
							<ChoiceRow label="Currency" value={form.currency ?? "INR"} onChange={set("currency")} options={CURRENCIES} />
							<TextRow label="First month" type="month" value={form.from} onChange={set("from")} placeholder="2026-04" error={form.from || form.to ? errors.from : undefined} />
							<TextRow label="Last month" type="month" value={form.to} onChange={set("to")} placeholder="2027-03" error={form.from || form.to ? errors.to : undefined} />
							<ChoiceRow label="How many receipts" value={String(form.every)} onChange={(value) => set("every")(Number(value) as ReceiptEvery)} options={EVERY} />
							<ChoiceRow label="Paid by" value={form.mode} onChange={set("mode")} options={MODES} />
						</div>
						<TextRow label="Payment reference (optional)" value={form.reference} onChange={set("reference")} hint="Printed on every receipt, so leave it empty when each month has its own number" />
						{isIndian && <CheckRow label="Leave a box for the revenue stamp" hint="On receipts above ₹5,000" checked={form.stampBox !== false} onChange={set("stampBox")} />}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Your receipts" />
						<p role="status" className="text-sm text-(--color-text-primary)">
							{receipts.length > 0
								? `${receipts.length} ${receipts.length === 1 ? "receipt" : "receipts"}, ${money(total, form.currency)} in all, on ${pages} A4 ${pages === 1 ? "page" : "pages"}.`
								: "Enter the rent and the months to see receipts."}
						</p>
						{notes.length > 0 && (
							<ul className="list-disc space-y-1 pl-5 text-sm text-(--color-text-primary)">
								{notes.map((note) => (
									<li key={note}>{note}</li>
								))}
							</ul>
						)}
						{current && (
							<>
								<style>{RECEIPT_CSS}</style>
								{/* receiptHtml escapes everything the visitor typed. */}
								<div dangerouslySetInnerHTML={{ __html: receiptHtml(current, form) }} />
								{receipts.length > 1 && (
									<div className="flex items-center justify-between gap-2 text-sm">
										<Button type="button" variant="outline" size="sm" aria-label="Previous receipt" disabled={shown === 0} onClick={() => setIndex(shown - 1)}>
											<ChevronLeft className="h-4 w-4" aria-hidden="true" />
										</Button>
										<span>
											Receipt {shown + 1} of {receipts.length}
										</span>
										<Button type="button" variant="outline" size="sm" aria-label="Next receipt" disabled={shown >= receipts.length - 1} onClick={() => setIndex(shown + 1)}>
											<ChevronRight className="h-4 w-4" aria-hidden="true" />
										</Button>
									</div>
								)}
							</>
						)}
						<Button type="button" disabled={receipts.length === 0 || Boolean(errors.pan)} onClick={print}>
							<Printer className="h-4 w-4" aria-hidden="true" />
							Print or save as PDF
						</Button>
						<p className="text-xs text-(--color-text-secondary)">For a PDF, choose Save as PDF as the printer. The landlord then signs each receipt.</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
