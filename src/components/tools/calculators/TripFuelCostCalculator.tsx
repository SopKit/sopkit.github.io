"use client";

import { useState } from "react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Choice, CopyResult, CurrencyChoice, MoneyField, ResultPanel, ResultRows, SmallNote } from "@/components/tools/calculators/finance-ui";
import { SwitchRow } from "@/components/tools/shared/small-tool-kit";
import { formatExact, readAmount, readNumber } from "@/lib/calculators/finance-input";
import { CURRENCIES, type CurrencyCode } from "@/lib/calculators/lumpsum";
import { tripCost, type EconomyUnit, type VolumeUnit } from "@/lib/calculators/trip-fuel";

type System = "metric" | "us" | "uk";

interface Form {
	distance: string;
	economy: string;
	economyUnit: EconomyUnit;
	price: string;
	currency: CurrencyCode;
}

/** Each system keeps its own numbers: a price per litre means nothing as a price per gallon. */
const START: Record<System, Form> = {
	metric: { distance: "300", economy: "15", economyUnit: "km/l", price: "100", currency: "INR" },
	us: { distance: "200", economy: "28", economyUnit: "mpg-us", price: "3.50", currency: "USD" },
	uk: { distance: "150", economy: "45", economyUnit: "mpg-uk", price: "1.40", currency: "GBP" },
};

const ECONOMY_LABEL: Record<EconomyUnit, string> = {
	"km/l": "km per litre",
	"l/100km": "litres per 100 km",
	"mpg-us": "miles per US gallon",
	"mpg-uk": "miles per UK gallon",
};

export default function TripFuelCostCalculator() {
	const [system, setSystem] = useState<System>("metric");
	const [forms, setForms] = useState(START);
	const [returnTrip, setReturnTrip] = useState(false);
	const [people, setPeople] = useState("1");

	const form = forms[system];
	const set = (patch: Partial<Form>) => setForms((prev) => ({ ...prev, [system]: { ...prev[system], ...patch } }));

	/** Rewrites the figure too, so the car stays the same: 20 km per litre is 5 litres per 100 km. */
	const setEconomyUnit = (economyUnit: EconomyUnit) => {
		const old = Number(form.economy);
		if (economyUnit !== form.economyUnit) set({ economyUnit, ...(old > 0 && { economy: String(Math.round(10000 / old) / 100) }) });
	};

	const metric = system === "metric";
	const distanceUnit = metric ? "km" : "mile";
	const distanceName = metric ? "km" : "miles";
	const priceUnit: VolumeUnit = system === "us" ? "us-gallon" : "litre";
	const symbol = CURRENCIES[form.currency].symbol;

	const distance = readNumber(form.distance.replace(/,/g, ""), { min: 0.1, max: 100000, unit: distanceName });
	const economy = readNumber(form.economy, { min: 0.1, max: 1000 });
	const price = readAmount(form.price, { what: "a fuel price" });
	const heads = readNumber(people, { min: 1, max: 100, whole: true });
	const ready = [distance, economy, price, heads].every((r) => !r.error);
	const trip = ready
		? tripCost({
				distance: distance.value,
				distanceUnit,
				economy: economy.value,
				economyUnit: form.economyUnit,
				price: price.value,
				priceUnit,
				returnTrip,
				people: heads.value,
			})
		: null;
	const money = (n: number) => formatExact(n, form.currency);
	const fuel = trip ? `${trip.fuel.toLocaleString("en-US", { maximumFractionDigits: 2 })} ${priceUnit === "litre" ? "litres" : "US gallons"}` : "";
	const travelled = trip ? `${trip.distance.toLocaleString("en-US", { maximumFractionDigits: 1 })} ${distanceName}` : "";

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="Units"
				value={system}
				onChange={(v) => setSystem(v as System)}
				tabs={[
					{ value: "metric", label: "km and litres" },
					{ value: "us", label: "US miles and gallons" },
					{ value: "uk", label: "UK miles and litres" },
				]}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Your trip" subtitle="The figures are an example. Use the price on the pump today." />
						<div className="grid gap-4 sm:grid-cols-2">
							<MoneyField label={`Distance one way (${distanceName})`} value={form.distance} onChange={(v) => set({ distance: v })} reading={distance} />
							<MoneyField
								label={metric ? "Mileage" : `Mileage (${system === "us" ? "US" : "UK"} mpg)`}
								value={form.economy}
								onChange={(v) => set({ economy: v })}
								reading={economy}
								hint={ECONOMY_LABEL[form.economyUnit]}
							/>
							{metric && (
								<Choice
									id="fuel-economy-unit"
									label="Mileage unit"
									value={form.economyUnit}
									onChange={setEconomyUnit}
									options={[
										{ value: "km/l", label: ECONOMY_LABEL["km/l"] },
										{ value: "l/100km", label: ECONOMY_LABEL["l/100km"] },
									]}
								/>
							)}
							<MoneyField label={`Fuel price per ${priceUnit === "litre" ? "litre" : "gallon"} (${symbol})`} value={form.price} onChange={(v) => set({ price: v })} reading={price} />
							<ToolField label="People sharing the cost" inputMode="numeric" autoComplete="off" value={people} onChange={(e) => setPeople(e.target.value)} error={heads.error} />
							{metric && <CurrencyChoice id="fuel-currency" value={form.currency} onChange={(v) => set({ currency: v })} />}
						</div>
						<SwitchRow id="fuel-return" label="Return trip" hint="Counts the distance twice." checked={returnTrip} onChange={setReturnTrip} />
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel ready={trip !== null} title="Fuel cost" label={returnTrip ? "There and back" : "One way"} value={trip ? money(trip.cost) : ""} note={trip ? `${fuel} for ${travelled}` : undefined}>
						{trip && (
							<>
								<ResultRows
									rows={[
										{ label: "Each person", value: money(trip.perPerson), strong: heads.value > 1 },
										{ label: metric ? "Each km" : "Each mile", value: money(trip.perDistance) },
										{ label: "Fuel needed", value: fuel },
									]}
								/>
								<CopyResult text={`Trip fuel cost: ${money(trip.cost)}\nDistance: ${travelled}\nFuel: ${fuel}\nEach person (${heads.value}): ${money(trip.perPerson)}`} />
							</>
						)}
					</ResultPanel>
					<SmallNote>Fuel only. Tolls, parking, food and wear on the vehicle come on top. City traffic, air conditioning and a full load use more than the brochure figure.</SmallNote>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
