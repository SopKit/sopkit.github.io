"use client";

import { useRef, useState } from "react";
import { Plus, Trash2, Utensils } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { MAX_AMOUNT, money, plain, readOr } from "@/lib/calculators/daily-money";
import { dishCost, ingredientCost, periodFoodCost, priceForTarget } from "@/lib/calculators/food-cost";
import { CalcError, CalcResult } from "./CalcResult";

type Mode = "dish" | "period";

const TABS = [
	{ value: "dish", label: "One dish" },
	{ value: "period", label: "Week or month" },
];
const MAX_INGREDIENTS = 30;

interface Row {
	id: number;
	name: string;
	packPrice: string;
	packSize: string;
	used: string;
}

const okMoney = (n: number | null): n is number => n !== null && n >= 0 && n <= MAX_AMOUNT;

export default function FoodCostCalculatorTool() {
	const [mode, setMode] = useState<Mode>("dish");
	const [rows, setRows] = useState<Row[]>([
		{ id: 1, name: "Pasta (g)", packPrice: "2.40", packSize: "1000", used: "500" },
		{ id: 2, name: "Tomatoes (g)", packPrice: "3.60", packSize: "2500", used: "1000" },
		{ id: 3, name: "Parmesan (g)", packPrice: "18", packSize: "1000", used: "120" },
	]);
	const [other, setOther] = useState("1.20");
	const [portions, setPortions] = useState("4");
	const [menuPrice, setMenuPrice] = useState("9.50");
	const [target, setTarget] = useState("30");
	const [opening, setOpening] = useState("4000");
	const [purchases, setPurchases] = useState("9500");
	const [closing, setClosing] = useState("3500");
	const [sales, setSales] = useState("32000");
	const nextId = useRef(4);

	const update = (id: number, patch: Partial<Row>) => setRows((all) => all.map((r) => (r.id === id ? { ...r, ...patch } : r)));

	/** Cost of each line, or null when a filled-in line cannot be worked out. */
	const costs = rows.map((r) => {
		if (!r.packPrice.trim() && !r.packSize.trim() && !r.used.trim()) return 0;
		const p = readOr(r.packPrice, 0);
		const s = readOr(r.packSize, 0);
		const q = readOr(r.used, 0);
		return !okMoney(p) || !okMoney(q) || s === null || s <= 0 ? null : ingredientCost({ packPrice: p, packSize: s, used: q });
	});

	let error: string | null = null;
	let result: React.ReactNode = null;
	if (mode === "dish") {
		const bad = costs.indexOf(null);
		const x = readOr(other, 0);
		const n = readOr(portions, 0);
		const m = readOr(menuPrice, 0);
		const t = readOr(target, 0);
		if (bad >= 0) error = `${rows[bad].name || `Ingredient ${bad + 1}`}: enter the pack price, the pack size (above 0) and the amount used as numbers.`;
		else if (!okMoney(x)) error = "Enter other food costs as a number, or leave the box empty.";
		else if (n === null || n <= 0) error = "Enter the number of portions, above 0.";
		else if (!okMoney(m) || m === 0) error = "Enter the menu price as a number above 0.";
		else if (t === null || t <= 0 || t > 100) error = "Enter a target food cost from 1 to 100%.";
		else {
			const batch = (costs as number[]).reduce((a, b) => a + b, 0) + x;
			const r = dishCost(batch, n, m);
			result = (
				<CalcResult
					label="Food cost percentage"
					value={`${plain(r.foodCostPercent, 1)}%`}
					detail={r.profit < 0 ? `The ingredients cost ${money(-r.profit)} more than the menu price.` : undefined}
					rows={[
						["Cost of the whole batch", money(batch)],
						["Cost per portion", money(r.perPortion)],
						["Left per portion after food", money(r.profit)],
						[`Price for a ${plain(t, 1)}% food cost`, money(priceForTarget(r.perPortion, t))],
					]}
					note="What is left still has to pay for staff, rent, energy and card fees. Use the menu price without sales tax or VAT."
				/>
			);
		}
	} else {
		const o = readOr(opening, 0);
		const p = readOr(purchases, 0);
		const c = readOr(closing, 0);
		const s = readOr(sales, 0);
		if (!okMoney(o) || !okMoney(p) || !okMoney(c)) error = "Enter the stock and purchase values as numbers, 0 or more.";
		else if (!okMoney(s) || s === 0) error = "Enter the food sales as a number above 0.";
		else if (c > o + p) error = "The closing stock is larger than the opening stock and purchases together. Check the counts.";
		else {
			const r = periodFoodCost(o, p, c, s);
			result = <CalcResult label="Food cost percentage" value={`${plain(r.percent, 1)}%`} rows={[["Food used", money(r.used)], ["Food sales", money(s)], ["Left after food", money(s - r.used)]]} note="Food used = opening stock + purchases − closing stock. It includes waste, staff meals and theft, so it is usually higher than the figure from your recipes." />;
		}
	}

	return (
		<ToolShell>
			<ToolModeTabs tabs={TABS} value={mode} onChange={(v) => setMode(v as Mode)} ariaLabel="What to cost" />
			<ToolGrid>
				<ToolGridMain>
					{mode === "dish" ? (
						<>
							<ToolPanel>
								<ToolSectionTitle icon={<Utensils className="h-4 w-4" aria-hidden="true" />} title="Ingredients" subtitle="Give the pack size and the amount used in the same unit, such as grams for both." />
								<div className="space-y-4">
									{rows.map((row, i) => (
										<div key={row.id} role="group" aria-label={`Ingredient ${i + 1}`} className="space-y-2 border-b border-(--color-border) pb-4">
											<div className="flex items-end gap-2">
												<ToolField label={`Ingredient ${i + 1}`} autoComplete="off" maxLength={40} value={row.name} onChange={(e) => update(row.id, { name: e.target.value })} className="min-w-0 flex-1" />
												<Button type="button" variant="ghost" size="icon" className="mb-1.5" aria-label={`Remove ${row.name || `ingredient ${i + 1}`}`} disabled={rows.length === 1} onClick={() => setRows((all) => all.filter((r) => r.id !== row.id))}>
													<Trash2 className="h-4 w-4" aria-hidden="true" />
												</Button>
											</div>
											<div className="grid grid-cols-3 items-end gap-2">
												<ToolField label="Pack price" inputMode="decimal" autoComplete="off" value={row.packPrice} onChange={(e) => update(row.id, { packPrice: e.target.value })} />
												<ToolField label="Pack size" inputMode="decimal" autoComplete="off" value={row.packSize} onChange={(e) => update(row.id, { packSize: e.target.value })} />
												<ToolField label="Used" inputMode="decimal" autoComplete="off" value={row.used} onChange={(e) => update(row.id, { used: e.target.value })} />
											</div>
											<p className="text-sm text-(--color-text-secondary)">
												Costs <span className="font-mono font-medium text-(--color-text-primary)">{costs[i] === null ? "–" : money(costs[i])}</span>
											</p>
										</div>
									))}
								</div>
								<Button
									type="button"
									variant="outline"
									disabled={rows.length >= MAX_INGREDIENTS}
									onClick={() => {
										const id = nextId.current++;
										setRows((all) => [...all, { id, name: "", packPrice: "", packSize: "", used: "" }]);
									}}
								>
									<Plus className="h-4 w-4" aria-hidden="true" />
									Add an ingredient
								</Button>
							</ToolPanel>
							<ToolPanel>
								<ToolSectionTitle title="Batch and price" />
								<div className="grid grid-cols-2 items-end gap-3">
									<ToolField label="Other food costs" inputMode="decimal" autoComplete="off" placeholder="0" value={other} onChange={(e) => setOther(e.target.value)} />
									<ToolField label="Portions" inputMode="decimal" autoComplete="off" value={portions} onChange={(e) => setPortions(e.target.value)} />
									<ToolField label="Menu price" inputMode="decimal" autoComplete="off" value={menuPrice} onChange={(e) => setMenuPrice(e.target.value)} />
									<ToolField label="Target food cost (%)" inputMode="decimal" autoComplete="off" value={target} onChange={(e) => setTarget(e.target.value)} />
								</div>
								<p className="text-xs text-(--color-text-secondary)">Other food costs is one sum for the batch: oil, salt, herbs, garnish.</p>
							</ToolPanel>
						</>
					) : (
						<ToolPanel>
							<ToolSectionTitle icon={<Utensils className="h-4 w-4" aria-hidden="true" />} title="Stock and sales" subtitle="Stock and purchases at what you paid, for the same week or month." />
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<ToolField label="Stock at the start" inputMode="decimal" autoComplete="off" value={opening} onChange={(e) => setOpening(e.target.value)} />
								<ToolField label="Food bought" inputMode="decimal" autoComplete="off" value={purchases} onChange={(e) => setPurchases(e.target.value)} />
								<ToolField label="Stock at the end" inputMode="decimal" autoComplete="off" value={closing} onChange={(e) => setClosing(e.target.value)} />
								<ToolField label="Food sales" inputMode="decimal" autoComplete="off" value={sales} onChange={(e) => setSales(e.target.value)} hint="Without tax, and without drinks." />
							</div>
						</ToolPanel>
					)}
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
