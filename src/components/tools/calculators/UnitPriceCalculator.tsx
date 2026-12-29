"use client";

import { useRef, useState } from "react";
import { Plus, Scale, Trash2 } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MAX_AMOUNT, money, plain, readOr } from "@/lib/calculators/daily-money";
import { PACK_UNITS, PRICE_BASES, pricePerBase, rankPacks, unitById, type Pack } from "@/lib/calculators/unit-price";
import { CalcError, CalcResult } from "./CalcResult";

interface Row {
	id: number;
	price: string;
	count: string;
	size: string;
	unit: string;
}

const MAX_PACKS = 8;
const letter = (i: number) => String.fromCharCode(65 + i);
/** Prices per gram or per sheet are small, so keep more decimals below 1. */
const price = (n: number) => (n < 1 ? plain(n, 4) : money(n));

export default function UnitPriceCalculator() {
	const [rows, setRows] = useState<Row[]>([
		{ id: 1, price: "4.00", count: "1", size: "450", unit: "g" },
		{ id: 2, price: "7.20", count: "1", size: "1", unit: "kg" },
	]);
	const nextId = useRef(3);

	const update = (id: number, patch: Partial<Row>) => setRows((all) => all.map((r) => (r.id === id ? { ...r, ...patch } : r)));

	let error: string | null = null;
	const packs: { index: number; pack: Pack }[] = [];
	rows.forEach((row, index) => {
		if (error || (row.price.trim() === "" && row.size.trim() === "")) return;
		const p = readOr(row.price, 0);
		const c = readOr(row.count, 1);
		const s = readOr(row.size, 0);
		if (p === null || p <= 0 || p > MAX_AMOUNT) error = `Pack ${letter(index)}: enter the price as a number above 0.`;
		else if (c === null || c <= 0) error = `Pack ${letter(index)}: enter how many are inside as a number above 0.`;
		else if (s === null || s <= 0) error = `Pack ${letter(index)}: enter the size as a number above 0.`;
		else packs.push({ index, pack: { price: p, count: c, size: s, unit: row.unit } });
	});
	const measures = new Set(packs.map((p) => unitById(p.pack.unit).measure));
	if (!error && measures.size > 1) error = "These packs cannot be compared: some are by weight, some by volume, length or pieces. Ounces (weight) and fluid ounces (volume) are different units too.";
	if (!error && packs.length === 0) error = "Enter the price and size of at least one pack.";

	const ranked = error ? [] : rankPacks(packs);
	const measure = unitById(packs[0]?.pack.unit ?? "g").measure;
	const bases = PRICE_BASES[measure];
	const best = ranked[0];
	const tie = ranked.length > 1 && ranked[1].extraPercent < 1e-9;

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle icon={<Scale className="h-4 w-4" aria-hidden="true" />} title="Packs to compare" subtitle="Units can differ, such as grams against pounds. For a six-pack of 330 ml, enter 6 inside and a size of 330 ml." />
				<div className="space-y-5">
					{rows.map((row, i) => (
						<div key={row.id} role="group" aria-label={`Pack ${letter(i)}`} className="space-y-2 border-b border-(--color-border) pb-4">
							<div className="flex min-h-9 items-center justify-between gap-2">
								<p className="text-sm font-semibold">Pack {letter(i)}</p>
								{rows.length > 2 && (
									<Button type="button" variant="ghost" size="icon" aria-label={`Remove pack ${letter(i)}`} onClick={() => setRows((all) => all.filter((r) => r.id !== row.id))}>
										<Trash2 className="h-4 w-4" aria-hidden="true" />
									</Button>
								)}
							</div>
							<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
								<ToolField label="Price" inputMode="decimal" autoComplete="off" value={row.price} onChange={(e) => update(row.id, { price: e.target.value })} />
								<ToolField label="Number inside" inputMode="decimal" autoComplete="off" value={row.count} onChange={(e) => update(row.id, { count: e.target.value })} />
								<ToolField label="Size of each" inputMode="decimal" autoComplete="off" value={row.size} onChange={(e) => update(row.id, { size: e.target.value })} />
								<ToolField label="Unit" fieldId={`up-unit-${row.id}`}>
									<Select value={row.unit} onValueChange={(v) => update(row.id, { unit: v })}>
										<SelectTrigger id={`up-unit-${row.id}`} className="w-full">
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											{PACK_UNITS.map((u) => (
												<SelectItem key={u.id} value={u.id}>
													{u.label}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</ToolField>
							</div>
						</div>
					))}
				</div>
				<Button
					type="button"
					variant="outline"
					disabled={rows.length >= MAX_PACKS}
					onClick={() => {
						const id = nextId.current++;
						setRows((all) => [...all, { id, price: "", count: "1", size: "", unit: all[all.length - 1]?.unit ?? "g" }]);
					}}
				>
					<Plus className="h-4 w-4" aria-hidden="true" />
					Add a pack
				</Button>
			</ToolPanel>
			<ToolGrid>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="Best value" />
						{error ? (
							<CalcError>{error}</CalcError>
						) : (
							<CalcResult
								label={ranked.length > 1 ? (tie ? "Same price for the same amount" : "Cheapest for the same amount") : "Price of"}
								value={tie ? `Packs ${ranked.filter((r) => r.extraPercent < 1e-9).map((r) => letter(r.index)).join(" and ")}` : `Pack ${letter(best.index)}`}
								detail={`${price(best.perBase * bases[0].size)} per ${bases[0].label}`}
								rows={ranked.filter((r) => r.extraPercent >= 1e-9).map((r) => [`Pack ${letter(r.index)} costs`, `${plain(r.extraPercent, 1)}% more`])}
							/>
						)}
					</ToolPanel>
				</ToolGridSide>
				<ToolGridMain>
					{!error && (
						<ToolPanel>
							<ToolSectionTitle title="Price per unit" />
							<div className="overflow-x-auto">
								<table className="w-full text-sm">
									<thead>
										<tr className="text-left text-(--color-text-secondary)">
											<th scope="col" className="py-2 pr-3 font-medium">Pack</th>
											{bases.map((b) => (
												<th key={b.label} scope="col" className="py-2 pl-2 text-right font-medium">
													{b.label}
												</th>
											))}
										</tr>
									</thead>
									<tbody>
										{packs.map(({ index, pack }) => (
											<tr key={index} className="border-t border-(--color-border)">
												<th scope="row" className="py-1.5 pr-3 text-left font-normal">{letter(index)}</th>
												{bases.map((b) => (
													<td key={b.label} className="py-1.5 pl-2 text-right font-mono">
														{price(pricePerBase(pack) * b.size)}
													</td>
												))}
											</tr>
										))}
									</tbody>
								</table>
							</div>
						</ToolPanel>
					)}
				</ToolGridMain>
			</ToolGrid>
		</ToolShell>
	);
}
