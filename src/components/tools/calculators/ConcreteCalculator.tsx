"use client";

import { useRef, useState } from "react";
import { HardHat, Plus, Ruler, Trash2 } from "lucide-react";
import {
	ToolShell,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
	ToolField,
	ToolModeTabs,
	DS,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
	BAG_SIZES,
	CEMENT_BAGS,
	CONCRETE_DENSITY,
	DRY_VOLUME_FACTOR,
	KG_PER_LB,
	LOOSE_AGGREGATE_DENSITY,
	M3_PER_FT3,
	M3_PER_YD3,
	NOMINAL_MIXES,
	SHAPES,
	bagsFor,
	convertEntry,
	itemVolume,
	parseMeasure,
	roundUpToQuarter,
	shapeSpec,
	siteMix,
	tidy,
	type ConcreteItem,
	type Entry,
	type MixRatio,
	type ShapeId,
	type UnitSystem,
} from "@/lib/calculators/concrete";

type Source = "bags" | "truck" | "site";

const UNIT_TABS = [
	{ value: "imperial", label: "Feet and inches" },
	{ value: "metric", label: "Metric" },
];
const SOURCE_TABS = [
	{ value: "bags", label: "Bags" },
	{ value: "truck", label: "Ready-mix" },
	{ value: "site", label: "Site mix" },
];
const MAX_ITEMS = 20;
const KG_M3_PER_LB_FT3 = KG_PER_LB / M3_PER_FT3;

const FIRST_ITEM: ConcreteItem = {
	id: 1,
	shape: "slab",
	entries: { length: { main: "10", inches: "0" }, width: { main: "10", inches: "0" }, thickness: { main: "4" } },
	quantity: "1",
	steps: "3",
};

function fmt(n: number, decimals: number): string {
	return new Intl.NumberFormat("en-US", { maximumFractionDigits: decimals }).format(n);
}

/** Two decimals for ordinary jobs, three when the volume is tiny. */
function vol(n: number): string {
	return fmt(n, n > 0 && n < 0.1 ? 3 : 2);
}

function money(n: number): string {
	return new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
}

export default function ConcreteCalculator() {
	const [units, setUnits] = useState<UnitSystem>("imperial");
	const [items, setItems] = useState<ConcreteItem[]>([FIRST_ITEM]);
	const nextId = useRef(2);
	const [waste, setWaste] = useState("10");
	const [source, setSource] = useState<Source>("bags");

	const [bagId, setBagId] = useState("80lb");
	/** null means the maker's figure for the chosen bag. */
	const [bagYield, setBagYield] = useState<string | null>(null);
	const [bagPrice, setBagPrice] = useState("");

	const [truckPrice, setTruckPrice] = useState("");
	const [delivery, setDelivery] = useState("");

	const [mixId, setMixId] = useState("1:2:4");
	const [customMix, setCustomMix] = useState({ cement: "1", sand: "2", aggregate: "3" });
	const [dryFactor, setDryFactor] = useState(String(DRY_VOLUME_FACTOR));
	const [cementBagId, setCementBagId] = useState("94lb");
	const [cementDensity, setCementDensity] = useState<string | null>(null);
	const [looseDensity, setLooseDensity] = useState<string | null>(null);

	const imperial = units === "imperial";

	const switchUnits = (next: UnitSystem) => {
		if (next === units) return;
		setItems((all) =>
			all.map((item) => ({
				...item,
				entries: Object.fromEntries(
					shapeSpec(item.shape).dimensions.map((dim) => [dim.key, convertEntry(item.entries[dim.key] ?? { main: "" }, dim.size, units, next)]),
				),
			})),
		);
		// Pick the bags sold in that system, and drop figures typed in the old units.
		setBagId(next === "metric" ? "20kg" : "80lb");
		setCementBagId(next === "metric" ? "50kg" : "94lb");
		setBagYield(null);
		setBagPrice("");
		setTruckPrice("");
		setCementDensity(null);
		setLooseDensity(null);
		setUnits(next);
	};

	const updateItem = (id: number, patch: Partial<ConcreteItem>) =>
		setItems((all) => all.map((item) => (item.id === id ? { ...item, ...patch } : item)));

	const setEntry = (item: ConcreteItem, key: string, patch: Partial<Entry>) =>
		updateItem(item.id, { entries: { ...item.entries, [key]: { ...(item.entries[key] ?? { main: "" }), ...patch } } });

	const changeShape = (item: ConcreteItem, shape: ShapeId) => {
		const before = shapeSpec(item.shape);
		// Keep sizes that mean the same thing in the new shape and clear the rest.
		const entries = Object.fromEntries(
			shapeSpec(shape).dimensions.map((dim) => {
				const same = before.dimensions.some((old) => old.key === dim.key && old.size === dim.size);
				return [dim.key, same ? (item.entries[dim.key] ?? { main: "" }) : { main: "" }];
			}),
		);
		updateItem(item.id, { shape, entries });
	};

	const addItem = () => {
		const id = nextId.current++;
		setItems((all) => [...all, { id, shape: "slab", entries: {}, quantity: "1", steps: "3" }]);
	};

	// -- Totals ---------------------------------------------------------------

	const results = items.map((item) => itemVolume(item, units));
	const exact = results.reduce((sum, r) => sum + ("volume" in r ? r.volume : 0), 0);
	const missing = results.filter((r) => "error" in r).length;
	const wasteValue = parseMeasure(waste);
	const wasteError = wasteValue === null || wasteValue > 100 ? "Enter a waste percentage from 0 to 100." : undefined;
	const wastePercent = wasteError || wasteValue === null ? 0 : wasteValue;
	const total = exact * (1 + wastePercent / 100);
	const hasVolume = exact > 0;

	const bigUnit = imperial ? "yd³" : "m³";
	const toBig = (m3: number) => (imperial ? m3 / M3_PER_YD3 : m3);
	const itemText = (m3: number) => (imperial ? `${vol(m3 / M3_PER_YD3)} yd³ (${vol(m3 / M3_PER_FT3)} ft³)` : `${fmt(m3, 3)} m³`);
	const weightText = (kg: number) => (imperial ? `${fmt(kg / KG_PER_LB, 0)} lb` : `${fmt(kg, 0)} kg`);

	// -- Premix ---------------------------------------------------------------

	const bag = BAG_SIZES.find((b) => b.id === bagId) ?? BAG_SIZES[0];
	const yieldUnit = imperial ? M3_PER_FT3 : 0.001;
	const yieldText = bagYield ?? tidy(bag.yieldM3 / yieldUnit, imperial ? 3 : 2);
	const typedYield = parseMeasure(yieldText);
	const yieldError = !typedYield ? "Enter the yield printed on the bag." : undefined;
	const yieldM3 = bagYield === null ? bag.yieldM3 : (typedYield ?? 0) * yieldUnit;
	const bags = yieldM3 > 0 ? bagsFor(total, yieldM3) : 0;
	const bagPriceValue = parseMeasure(bagPrice);
	const bagRows = [...BAG_SIZES].sort((a, b) => Number(b.system === units) - Number(a.system === units));

	// -- Ready-mix ------------------------------------------------------------

	const order = roundUpToQuarter(toBig(total));
	const truckPriceValue = parseMeasure(truckPrice);
	const deliveryValue = parseMeasure(delivery);

	// -- Site mix -------------------------------------------------------------

	const densityUnit = imperial ? KG_M3_PER_LB_FT3 : 1;
	const densityName = imperial ? "lb/ft³" : "kg/m³";
	const cementBag = CEMENT_BAGS.find((b) => b.id === cementBagId) ?? CEMENT_BAGS[0];
	const cementText = cementDensity ?? tidy(cementBag.density / densityUnit, 1);
	const looseText = looseDensity ?? tidy(LOOSE_AGGREGATE_DENSITY / densityUnit, 1);
	const cementDensityKg = cementDensity === null ? cementBag.density : (parseMeasure(cementDensity) ?? 0) * densityUnit;
	const looseDensityKg = looseDensity === null ? LOOSE_AGGREGATE_DENSITY : (parseMeasure(looseDensity) ?? 0) * densityUnit;
	const preset = NOMINAL_MIXES.find((m) => m.id === mixId);
	const ratio: MixRatio = preset
		? preset.ratio
		: {
				cement: parseMeasure(customMix.cement) ?? 0,
				sand: parseMeasure(customMix.sand) ?? 0,
				aggregate: parseMeasure(customMix.aggregate) ?? 0,
			};
	const dryValue = parseMeasure(dryFactor) ?? 0;
	const siteError = !(ratio.cement > 0 && ratio.sand > 0 && ratio.aggregate > 0)
		? "Every part of the mix must be above 0."
		: dryValue < 1 || dryValue > 2
			? "The dry volume factor must be between 1 and 2."
			: !(cementDensityKg > 0 && looseDensityKg > 0)
				? "Densities must be above 0."
				: null;
	const mix = siteError ? null : siteMix(total, ratio, dryValue, cementDensityKg, cementBag.kg, looseDensityKg);
	const looseVolume = (m3: number) => (imperial ? `${vol(m3 / M3_PER_FT3)} ft³ (${vol(m3 / M3_PER_YD3)} yd³)` : `${fmt(m3, 3)} m³`);

	return (
		<ToolShell>
			<ToolModeTabs tabs={UNIT_TABS} value={units} onChange={(v) => switchUnits(v as UnitSystem)} ariaLabel="Units" />

			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle
							icon={<Ruler className="h-4 w-4" aria-hidden="true" />}
							title="What you are pouring"
							subtitle={imperial ? "Fractions such as 3 1/2 work in every box." : "Large sizes are in metres, small ones in centimetres."}
						/>
						<div className="space-y-6">
							{items.map((item, index) => {
								const spec = shapeSpec(item.shape);
								const result = results[index];
								const id = `cc-shape-${item.id}`;
								return (
									<div key={item.id} role="group" aria-label={`Item ${index + 1}: ${spec.name}`} className="space-y-3 border-b border-(--color-border) pb-5">
										<div className="flex items-end gap-3">
											<ToolField label={`Item ${index + 1}`} fieldId={id} className="min-w-0 flex-1">
												<Select value={item.shape} onValueChange={(v) => changeShape(item, v as ShapeId)}>
													<SelectTrigger id={id} className="w-full">
														<SelectValue />
													</SelectTrigger>
													<SelectContent>
														{SHAPES.map((s) => (
															<SelectItem key={s.id} value={s.id}>
																{s.name}
															</SelectItem>
														))}
													</SelectContent>
												</Select>
											</ToolField>
											<Button type="button" variant="ghost" size="icon" aria-label={`Remove item ${index + 1}, ${spec.name}`} disabled={items.length === 1} onClick={() => setItems((all) => all.filter((x) => x.id !== item.id))}>
												<Trash2 className="h-4 w-4" aria-hidden="true" />
											</Button>
										</div>
										<p className="text-xs text-(--color-text-secondary)">{spec.note}</p>
										<div className="grid grid-cols-2 items-end gap-3">
											{spec.dimensions.map((dim) => {
												const entry = item.entries[dim.key] ?? { main: "" };
												const optional = dim.optional ? ", optional" : "";
												if (imperial && dim.size === "long") {
													return (
														<div key={dim.key} className="col-span-2 grid grid-cols-2 items-end gap-3">
															<ToolField label={`${dim.label} (ft${optional})`} inputMode="decimal" autoComplete="off" value={entry.main} onChange={(e) => setEntry(item, dim.key, { main: e.target.value })} />
															<ToolField label={`${dim.label} (in)`} inputMode="decimal" autoComplete="off" placeholder="0" value={entry.inches ?? ""} onChange={(e) => setEntry(item, dim.key, { inches: e.target.value })} />
														</div>
													);
												}
												const unit = imperial ? "in" : dim.size === "long" ? "m" : "cm";
												return <ToolField key={dim.key} label={`${dim.label} (${unit}${optional})`} inputMode="decimal" autoComplete="off" value={entry.main} onChange={(e) => setEntry(item, dim.key, { main: e.target.value })} />;
											})}
											{spec.counted && <ToolField label="Number of steps" inputMode="numeric" autoComplete="off" value={item.steps} onChange={(e) => updateItem(item.id, { steps: e.target.value })} />}
											<ToolField label="Quantity" inputMode="numeric" autoComplete="off" value={item.quantity} onChange={(e) => updateItem(item.id, { quantity: e.target.value })} />
										</div>
										{"volume" in result ? (
											<p className="text-sm">
												<span className="text-(--color-text-secondary)">This item: </span>
												<span className="font-semibold">{itemText(result.volume)}</span>
											</p>
										) : (
											<p role="alert" className="text-sm text-(--color-text-error)">
												{result.error}
											</p>
										)}
									</div>
								);
							})}
						</div>
						<Button type="button" variant="outline" onClick={addItem} disabled={items.length >= MAX_ITEMS} aria-label="Add another item">
							<Plus className="h-4 w-4" aria-hidden="true" />
							Add another item
						</Button>
						<ToolField label="Extra for waste (%)" inputMode="decimal" autoComplete="off" value={waste} onChange={(e) => setWaste(e.target.value)} error={wasteError} hint="Covers spills, uneven ground and forms that bow. 5 to 10% is a common allowance." />
					</ToolPanel>
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="Concrete needed" />
						{hasVolume ? (
							<>
								<div className="space-y-1">
									<p className="text-4xl font-bold tracking-tight">
										{vol(toBig(total))} {bigUnit}
									</p>
									<p className="text-sm">{wastePercent > 0 ? `including ${fmt(wastePercent, 1)}% extra. The forms themselves hold ${vol(toBig(exact))} ${bigUnit}.` : "with no allowance for waste."}</p>
								</div>
								<table className="w-full text-sm">
									<thead>
										<tr className="text-left text-(--color-text-secondary)">
											<th scope="col" className="py-2 pr-3 font-medium">Unit</th>
											<th scope="col" className="py-2 pr-3 text-right font-medium">Exact</th>
											<th scope="col" className="py-2 text-right font-medium">With extra</th>
										</tr>
									</thead>
									<tbody>
										{(
											[
												["Cubic yards", M3_PER_YD3],
												["Cubic feet", M3_PER_FT3],
												["Cubic metres", 1],
											] as const
										).map(([name, size]) => (
											<tr key={name} className="border-t border-(--color-border)">
												<th scope="row" className="py-1.5 pr-3 text-left font-normal">{name}</th>
												<td className="py-1.5 pr-3 text-right font-mono">{size === 1 ? fmt(exact, 3) : vol(exact / size)}</td>
												<td className="py-1.5 text-right font-mono">{size === 1 ? fmt(total, 3) : vol(total / size)}</td>
											</tr>
										))}
									</tbody>
								</table>
								<p className="text-xs text-(--color-text-secondary)">
									{imperial
										? `In place it weighs about ${fmt((exact / M3_PER_FT3) * 150, 0)} lb, taking plain concrete as 150 lb/ft³.`
										: `In place it weighs about ${fmt(exact * CONCRETE_DENSITY, 0)} kg, taking plain concrete as 2,400 kg/m³.`}
								</p>
							</>
						) : (
							<p className="text-sm text-(--color-text-secondary)">Enter the sizes of at least one item to see the volume.</p>
						)}
						{missing > 0 && hasVolume && (
							<p className="text-sm font-medium">
								{missing === 1 ? "1 item is not counted yet. See the message under it." : `${missing} items are not counted yet. See the messages under them.`}
							</p>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>

			<ToolPanel>
				<ToolSectionTitle title="How you will get it" subtitle="Each tab uses the total above, extra included." />
				<ToolModeTabs tabs={SOURCE_TABS} value={source} onChange={(v) => setSource(v as Source)} ariaLabel="Source of the concrete" />

				{source === "bags" && (
					<div className="space-y-5">
						<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
							<ToolField label="Bag you are buying" fieldId="cc-bag">
								<Select
									value={bagId}
									onValueChange={(v) => {
										setBagId(v);
										setBagYield(null);
									}}
								>
									<SelectTrigger id="cc-bag" className="w-full h-11">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{bagRows.map((b) => (
											<SelectItem key={b.id} value={b.id}>
												{b.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</ToolField>
							<ToolField label={`Yield per bag (${imperial ? "ft³" : "litres"})`} inputMode="decimal" autoComplete="off" value={yieldText} onChange={(e) => setBagYield(e.target.value)} error={yieldError} hint="Change it to match your bag." />
							<ToolField label="Price per bag (optional)" inputMode="decimal" autoComplete="off" value={bagPrice} onChange={(e) => setBagPrice(e.target.value)} error={bagPriceValue === null ? "Enter a plain number." : undefined} />
						</div>
						{hasVolume && bags > 0 && (
							<div aria-live="polite" className="space-y-1">
								<p className="text-2xl font-bold tracking-tight">
									{fmt(bags, 0)} {bags === 1 ? "bag" : "bags"} of {bag.label}
								</p>
								{bagPriceValue ? <p className="text-sm">{`Cost: ${fmt(bags, 0)} × ${money(bagPriceValue)} = ${money(bags * bagPriceValue)}`}</p> : null}
							</div>
						)}
						{hasVolume && (
							<table className="w-full text-sm">
								<caption className="pb-2 text-left text-xs text-(--color-text-secondary)">The same pour in other bag sizes, at the makers' yields</caption>
								<thead>
									<tr className="text-left text-(--color-text-secondary)">
										<th scope="col" className="py-2 pr-3 font-medium">Bag</th>
										<th scope="col" className="py-2 pr-3 font-medium">Yield</th>
										<th scope="col" className="py-2 text-right font-medium">Bags</th>
									</tr>
								</thead>
								<tbody>
									{bagRows.map((b) => (
										<tr key={b.id} className="border-t border-(--color-border)">
											<th scope="row" className="py-1.5 pr-3 text-left font-normal">{b.label}</th>
											<td className="py-1.5 pr-3 font-mono">{imperial ? `${fmt(b.yieldM3 / M3_PER_FT3, 3)} ft³` : `${fmt(b.yieldM3 * 1000, 1)} L`}</td>
											<td className="py-1.5 text-right font-mono">{fmt(bagsFor(total, b.yieldM3), 0)}</td>
										</tr>
									))}
								</tbody>
							</table>
						)}
						<p className="text-xs text-(--color-text-secondary)">
							Yields: 40 to 90 lb from the Quikrete Concrete Mix No. 1101 data sheet, 30 kg from Sakrete Concrete Mix in Canada, 20 kg from an Australian data sheet that gives 108 bags to the cubic metre. High-strength and fast-setting mixes can differ.
						</p>
					</div>
				)}

				{source === "truck" && (
					<div className="space-y-5">
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<ToolField label={`Price per ${imperial ? "cubic yard" : "cubic metre"} (optional)`} inputMode="decimal" autoComplete="off" value={truckPrice} onChange={(e) => setTruckPrice(e.target.value)} error={truckPriceValue === null ? "Enter a plain number." : undefined} />
							<ToolField label="Delivery or small-load fee (optional)" inputMode="decimal" autoComplete="off" value={delivery} onChange={(e) => setDelivery(e.target.value)} error={deliveryValue === null ? "Enter a plain number." : undefined} />
						</div>
						{hasVolume && (
							<div aria-live="polite" className="space-y-1">
								<p className="text-2xl font-bold tracking-tight">
									Order {fmt(order, 2)} {bigUnit}
								</p>
								<p className="text-sm">
									{`${vol(toBig(total))} ${bigUnit} rounded up to the next quarter.`}
									{truckPriceValue ? ` Cost: ${fmt(order, 2)} × ${money(truckPriceValue)}${deliveryValue ? ` + ${money(deliveryValue)}` : ""} = ${money(order * truckPriceValue + (deliveryValue ?? 0))}.` : ""}
								</p>
							</div>
						)}
						<p className="text-xs text-(--color-text-secondary)">Ask the supplier for the smallest load they deliver, the steps they sell in, and how long the truck can wait.</p>
					</div>
				)}

				{source === "site" && (
					<div className="space-y-5">
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<ToolField label="Mix by volume (cement : sand : aggregate)" fieldId="cc-mix">
								<Select value={mixId} onValueChange={setMixId}>
									<SelectTrigger id="cc-mix" className="w-full h-11">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{NOMINAL_MIXES.map((m) => (
											<SelectItem key={m.id} value={m.id}>
												{m.id.split(":").join(" : ")}
											</SelectItem>
										))}
										<SelectItem value="custom">Custom mix</SelectItem>
									</SelectContent>
								</Select>
							</ToolField>
							<ToolField label="Cement bag" fieldId="cc-cement">
								<Select
									value={cementBagId}
									onValueChange={(v) => {
										setCementBagId(v);
										setCementDensity(null);
									}}
								>
									<SelectTrigger id="cc-cement" className="w-full h-11">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{CEMENT_BAGS.map((b) => (
											<SelectItem key={b.id} value={b.id}>
												{b.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</ToolField>
						</div>
						{mixId === "custom" && (
							<div className="grid grid-cols-3 gap-3">
								<ToolField label="Cement" inputMode="decimal" autoComplete="off" value={customMix.cement} onChange={(e) => setCustomMix((m) => ({ ...m, cement: e.target.value }))} />
								<ToolField label="Sand" inputMode="decimal" autoComplete="off" value={customMix.sand} onChange={(e) => setCustomMix((m) => ({ ...m, sand: e.target.value }))} />
								<ToolField label="Aggregate" inputMode="decimal" autoComplete="off" value={customMix.aggregate} onChange={(e) => setCustomMix((m) => ({ ...m, aggregate: e.target.value }))} />
							</div>
						)}
						<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
							<ToolField label="Dry volume factor" inputMode="decimal" autoComplete="off" value={dryFactor} onChange={(e) => setDryFactor(e.target.value)} hint="Loose dry volume needed for 1 of finished concrete." />
							<ToolField label={`Cement density (${densityName})`} inputMode="decimal" autoComplete="off" value={cementText} onChange={(e) => setCementDensity(e.target.value)} hint={cementBagId === "94lb" ? "A 94 lb bag is labelled as 1 ft³." : "Ordinary loose cement."} />
							<ToolField label={`Sand and stone density (${densityName})`} inputMode="decimal" autoComplete="off" value={looseText} onChange={(e) => setLooseDensity(e.target.value)} hint="Only affects their weight. Dry and loose." />
						</div>
						{siteError && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{siteError}
							</p>
						)}
						{mix && hasVolume && (
							<div aria-live="polite" className="space-y-3">
								<p className="text-2xl font-bold tracking-tight">
									{fmt(Math.ceil(mix.cementBags - 1e-6), 0)} {Math.ceil(mix.cementBags - 1e-6) === 1 ? "bag" : "bags"} of cement
								</p>
								<table className="w-full text-sm">
									<thead>
										<tr className="text-left text-(--color-text-secondary)">
											<th scope="col" className="py-2 pr-3 font-medium">Material</th>
											<th scope="col" className="py-2 pr-3 font-medium">Amount</th>
											<th scope="col" className="py-2 text-right font-medium">Weight</th>
										</tr>
									</thead>
									<tbody>
										<tr className="border-t border-(--color-border)">
											<th scope="row" className="py-1.5 pr-3 text-left font-normal">Cement</th>
											<td className="py-1.5 pr-3 font-mono">{`${fmt(mix.cementBags, 2)} × ${cementBag.label}`}</td>
											<td className="py-1.5 text-right font-mono whitespace-nowrap">{weightText(mix.cementKg)}</td>
										</tr>
										<tr className="border-t border-(--color-border)">
											<th scope="row" className="py-1.5 pr-3 text-left font-normal">Sand</th>
											<td className="py-1.5 pr-3 font-mono">{looseVolume(mix.sandM3)}</td>
											<td className="py-1.5 text-right font-mono whitespace-nowrap">{weightText(mix.sandKg)}</td>
										</tr>
										<tr className="border-t border-(--color-border)">
											<th scope="row" className="py-1.5 pr-3 text-left font-normal">Aggregate</th>
											<td className="py-1.5 pr-3 font-mono">{looseVolume(mix.aggregateM3)}</td>
											<td className="py-1.5 text-right font-mono whitespace-nowrap">{weightText(mix.aggregateKg)}</td>
										</tr>
									</tbody>
								</table>
								<p className="text-xs text-(--color-text-secondary)">
									{`${itemText(total)} × ${tidy(dryValue, 3)} = ${looseVolume(mix.dryVolume)} of dry material, split ${tidy(ratio.cement, 3)} : ${tidy(ratio.sand, 3)} : ${tidy(ratio.aggregate, 3)}. Some guides count wastage inside 1.54; if yours does, set the extra for waste to 0.`}
								</p>
							</div>
						)}
					</div>
				)}
				{!hasVolume && <p className="text-sm text-(--color-text-secondary)">Quantities appear once an item above has its sizes.</p>}
				<div className={`${DS.fileBar} items-start flex-nowrap! justify-start!`}>
					<HardHat className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
					<p className="leading-relaxed">
						This page counts volume and materials. It does not check strength, thickness, reinforcement or soil. Footings, columns, retaining walls, suspended slabs and anything else that carries load need an engineer's design and your local building code.
					</p>
				</div>
			</ToolPanel>
		</ToolShell>
	);
}
