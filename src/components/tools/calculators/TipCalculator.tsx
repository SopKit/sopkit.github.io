"use client";

import { useRef, useState } from "react";
import { Plus, Trash2, Users } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MAX_AMOUNT, money, plain, readOr } from "@/lib/calculators/daily-money";
import { splitByOrder, splitEvenly, type Rounding, type ShareGroup } from "@/lib/calculators/tip";
import { CalcError, CalcResult } from "./CalcResult";

type Mode = "even" | "orders";

const TABS = [
	{ value: "even", label: "Split evenly" },
	{ value: "orders", label: "By what each had" },
];
const QUICK_TIPS = ["10", "15", "18", "20", "25"];
const MAX_PEOPLE = 20;

interface Person {
	id: number;
	name: string;
	amount: string;
}

const persons = (n: number) => (n === 1 ? "1 person pays" : `${n} people pay`);

function sharesText(shares: ShareGroup[]): string {
	return shares.map((s) => `${persons(s.people)} ${money(s.amount)}`).join(", ");
}

export default function TipCalculator() {
	const [mode, setMode] = useState<Mode>("even");
	const [bill, setBill] = useState("86.40");
	const [tip, setTip] = useState("18");
	const [people, setPeople] = useState("3");
	const [taxInBill, setTaxInBill] = useState("");
	const [rounding, setRounding] = useState<Rounding>("none");
	const [extras, setExtras] = useState("4.50");
	const [orders, setOrders] = useState<Person[]>([
		{ id: 1, name: "Person 1", amount: "18.50" },
		{ id: 2, name: "Person 2", amount: "24" },
		{ id: 3, name: "Person 3", amount: "12.75" },
	]);
	const nextId = useRef(4);

	const t = readOr(tip, 0);
	const tipError = t === null || t < 0 || t > 100 ? "Enter a tip from 0 to 100%." : null;
	let error: string | null = tipError;
	let result: React.ReactNode = null;

	if (mode === "even" && !error && t !== null) {
		const b = readOr(bill, 0);
		const n = readOr(people, 0);
		const tax = readOr(taxInBill, 0);
		if (b === null || b <= 0 || b > MAX_AMOUNT) error = "Enter the bill as a number above 0.";
		else if (n === null || !Number.isInteger(n) || n < 1 || n > 1000) error = "Enter a whole number of people, from 1 to 1,000.";
		else if (tax === null || tax < 0 || tax >= b) error = "The tax has to be 0 or more and less than the bill.";
		else {
			const r = splitEvenly(b, t, n, rounding, tax);
			const single = r.shares.length === 1;
			const rows: [string, string][] = [["Tip", money(r.tip)], ["Bill and tip", money(r.total)]];
			if (rounding !== "none") rows.push(["Tip after rounding", `${plain(r.effectivePercent)}%`]);
			if (n > 1) rows.push(["Tip per person, about", money(r.tip / n)]);
			result = (
				<CalcResult
					label={n === 1 ? "You pay" : "Each person pays"}
					value={money(r.shares[0].amount)}
					detail={single ? undefined : `${sharesText(r.shares)}. That adds up to ${money(r.total)} exactly.`}
					rows={rows}
					note={rounding === "none" ? undefined : "Rounding goes up only, and the difference is added to the tip."}
				/>
			);
		}
	}

	if (mode === "orders" && !error && t !== null) {
		const amounts = orders.map((o) => readOr(o.amount, 0));
		const x = readOr(extras, 0);
		const bad = amounts.findIndex((a) => a === null || a < 0 || a > MAX_AMOUNT);
		if (bad >= 0) error = `The amount for ${orders[bad].name || `person ${bad + 1}`} is not a number of 0 or more.`;
		else if (x === null || x < 0 || x > MAX_AMOUNT) error = "Enter tax and shared charges as a number, 0 or more.";
		else if (amounts.every((a) => a === 0)) error = "Enter what at least one person ordered.";
		else {
			const r = splitByOrder(amounts as number[], x, t);
			result = (
				<>
					<CalcResult label="Bill and tip" value={money(r.total)} rows={[["Orders", money(r.food)], ["Tax and shared charges", money(x)], ["Tip", money(r.tip)]]} />
					<table className="w-full text-sm">
						<caption className="pb-1 text-left text-(--color-text-secondary)">What each person pays</caption>
						<thead>
							<tr className="text-left text-(--color-text-secondary)">
								<th scope="col" className="py-1.5 pr-2 font-medium">Name</th>
								<th scope="col" className="py-1.5 pr-2 text-right font-medium">Tax and tip</th>
								<th scope="col" className="py-1.5 text-right font-medium">Pays</th>
							</tr>
						</thead>
						<tbody>
							{r.shares.map((share, i) => (
								<tr key={orders[i].id} className="border-t border-(--color-border)">
									<th scope="row" className="max-w-32 truncate py-1.5 pr-2 text-left font-normal">{orders[i].name || `Person ${i + 1}`}</th>
									<td className="py-1.5 pr-2 text-right font-mono">{money(share.extras)}</td>
									<td className="py-1.5 text-right font-mono font-semibold">{money(share.pays)}</td>
								</tr>
							))}
						</tbody>
					</table>
				</>
			);
		}
	}

	const setOrder = (id: number, patch: Partial<Person>) => setOrders((all) => all.map((o) => (o.id === id ? { ...o, ...patch } : o)));

	return (
		<ToolShell>
			<ToolModeTabs tabs={TABS} value={mode} onChange={(v) => setMode(v as Mode)} ariaLabel="How to split the bill" />
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Users className="h-4 w-4" aria-hidden="true" />} title={mode === "even" ? "Bill" : "Who had what"} />
						{mode === "even" ? (
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<ToolField label="Bill amount" inputMode="decimal" autoComplete="off" value={bill} onChange={(e) => setBill(e.target.value)} />
								<ToolField label="Number of people" inputMode="numeric" autoComplete="off" value={people} onChange={(e) => setPeople(e.target.value)} />
							</div>
						) : (
							<div className="space-y-3">
								{orders.map((o, i) => (
									<div key={o.id} role="group" aria-label={`Person ${i + 1}`} className="flex items-end gap-2">
										<ToolField label={`Name ${i + 1}`} autoComplete="off" maxLength={30} value={o.name} onChange={(e) => setOrder(o.id, { name: e.target.value })} className="min-w-0 flex-1" />
										<ToolField label="Ordered" inputMode="decimal" autoComplete="off" value={o.amount} onChange={(e) => setOrder(o.id, { amount: e.target.value })} className="w-24 shrink-0" />
										<Button type="button" variant="ghost" size="icon" className="mb-1.5" aria-label={`Remove ${o.name || `person ${i + 1}`}`} disabled={orders.length <= 2} onClick={() => setOrders((all) => all.filter((p) => p.id !== o.id))}>
											<Trash2 className="h-4 w-4" aria-hidden="true" />
										</Button>
									</div>
								))}
								<Button
									type="button"
									variant="outline"
									disabled={orders.length >= MAX_PEOPLE}
									onClick={() => {
										const id = nextId.current++;
										setOrders((all) => [...all, { id, name: `Person ${all.length + 1}`, amount: "" }]);
									}}
								>
									<Plus className="h-4 w-4" aria-hidden="true" />
									Add a person
								</Button>
								<ToolField label="Tax and shared charges" inputMode="decimal" autoComplete="off" placeholder="0" value={extras} onChange={(e) => setExtras(e.target.value)} hint="Shared out in proportion to what each person ordered. The tip is worked out on the orders only." />
							</div>
						)}
						<div className="space-y-2">
							<ToolField label="Tip (%)" inputMode="decimal" autoComplete="off" value={tip} onChange={(e) => setTip(e.target.value)} />
							<div className="flex flex-wrap gap-2" role="group" aria-label="Common tips">
								{QUICK_TIPS.map((q) => (
									<Button key={q} type="button" size="sm" variant={tip.trim() === q ? "default" : "outline"} aria-pressed={tip.trim() === q} onClick={() => setTip(q)}>
										{`${q}%`}
									</Button>
								))}
							</div>
						</div>
						{mode === "even" && (
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<ToolField label="Rounding" fieldId="tip-rounding">
									<Select value={rounding} onValueChange={(v) => setRounding(v as Rounding)}>
										<SelectTrigger id="tip-rounding" className="w-full">
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="none">Exact to the cent</SelectItem>
											<SelectItem value="total">Round the total up</SelectItem>
											<SelectItem value="share">Round each share up</SelectItem>
										</SelectContent>
									</Select>
								</ToolField>
								<ToolField label="Tax in the bill, optional" inputMode="decimal" autoComplete="off" placeholder="0" value={taxInBill} onChange={(e) => setTaxInBill(e.target.value)} hint="Fill in to tip on the price before tax." />
							</div>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="Result" />
						{error ? <CalcError>{error}</CalcError> : result}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
