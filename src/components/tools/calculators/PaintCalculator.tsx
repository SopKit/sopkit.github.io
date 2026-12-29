"use client";

import { useState } from "react";
import { PaintRoller } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { FT, FT2, US_GALLON_L, UnitMemory, parseMeasure, type UnitSystem } from "@/lib/calculators/building";
import { MAX_AMOUNT, money, plain, readOr } from "@/lib/calculators/daily-money";
import { estimatePaint } from "@/lib/calculators/paint";
import { CalcError, CalcResult } from "./CalcResult";

const UNIT_TABS = [
	{ value: "imperial", label: "Feet and gallons" },
	{ value: "metric", label: "Metres and litres" },
];
/** Square metres per litre in one square foot per US gallon. */
const COVERAGE = FT2 / US_GALLON_L;

export default function PaintCalculator() {
	const [units, setUnits] = useState<UnitSystem>("imperial");
	const [length, setLength] = useState("12");
	const [width, setWidth] = useState("12");
	const [height, setHeight] = useState("9");
	const [ceiling, setCeiling] = useState(false);
	const [doors, setDoors] = useState("1");
	const [doorArea, setDoorArea] = useState("20");
	const [windows, setWindows] = useState("2");
	const [windowArea, setWindowArea] = useState("15");
	const [coats, setCoats] = useState("2");
	const [coverage, setCoverage] = useState("350");
	const [canSize, setCanSize] = useState("1");
	const [canPrice, setCanPrice] = useState("");
	const [memory] = useState(() => new UnitMemory());

	const imperial = units === "imperial";
	const u = imperial ? { long: "ft", area: "sq ft", vol: "gal", volume: "gallons" } : { long: "m", area: "m²", vol: "L", volume: "litres" };

	const switchUnits = (next: UnitSystem) => {
		if (next === units) return;
		const toMetric = next === "metric";
		const long = (key: string, t: string) => memory.convert(key, t, toMetric ? FT : 1, toMetric ? 1 : FT, 3);
		const area = (key: string, t: string) => memory.convert(key, t, toMetric ? FT2 : 1, toMetric ? 1 : FT2, 3);
		setLength(long("length", length));
		setWidth(long("width", width));
		setHeight(long("height", height));
		setDoorArea(area("door", doorArea));
		setWindowArea(area("window", windowArea));
		setCoverage(memory.convert("coverage", coverage, toMetric ? COVERAGE : 1, toMetric ? 1 : COVERAGE, toMetric ? 1 : 0));
		// Tins come in different sizes in each system, so offer the usual one.
		setCanSize(toMetric ? "5" : "1");
		setCanPrice("");
		setUnits(next);
	};

	const read = [length, width, height, doors, doorArea, windows, windowArea, coats, coverage, canSize].map(parseMeasure);
	const [L, W, H, nd, da, nw, wa, ct, cov, can] = read;
	const price = readOr(canPrice, 0);

	let error: string | null = null;
	if (!L || !W || !H) error = "Enter the room length, width and wall height as numbers above 0.";
	else if (Math.max(L, W, H) > 3000) error = "That room is too large to be right. Check the units.";
	else if (nd === null || da === null || nw === null || wa === null) error = "Enter the doors and windows as numbers, or 0.";
	else if (!ct || !Number.isInteger(ct) || ct > 10) error = "Enter a whole number of coats, from 1 to 10.";
	else if (!cov) error = "Enter the coverage printed on the tin, above 0.";
	else if (!can) error = "Enter the size of one tin, above 0.";
	else if (price === null || price < 0 || price > MAX_AMOUNT) error = "Enter the price per tin as a number, or leave it empty.";

	const r = error
		? null
		: estimatePaint({
				length: L ?? 0,
				width: W ?? 0,
				height: H ?? 0,
				includeCeiling: ceiling,
				doors: nd ?? 0,
				doorArea: da ?? 0,
				windows: nw ?? 0,
				windowArea: wa ?? 0,
				coats: ct ?? 1,
				coverage: cov ?? 1,
				canSize: can ?? 1,
			});

	const rows: [string, string][] = [];
	if (r) {
		rows.push(["Walls", `${plain(r.walls, 1)} ${u.area}`], ["Doors and windows", `− ${plain(r.openings, 1)} ${u.area}`]);
		if (ceiling) rows.push(["Ceiling", `${plain(r.ceiling, 1)} ${u.area}`]);
		rows.push(["Area per coat", `${plain(r.area, 1)} ${u.area}`]);
		rows.push([imperial ? "In litres" : "In US gallons", imperial ? `${plain(r.volume * US_GALLON_L, 1)} L` : `${plain(r.volume / US_GALLON_L, 2)} gal`]);
		rows.push([`Tins of ${plain(can ?? 0, 2)} ${u.vol}`, plain(r.cans, 0)]);
		if (price) rows.push(["Cost", money(r.cans * price)]);
	}

	return (
		<ToolShell>
			<ToolModeTabs tabs={UNIT_TABS} value={units} onChange={(v) => switchUnits(v as UnitSystem)} ariaLabel="Units" />
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<PaintRoller className="h-4 w-4" aria-hidden="true" />} title="Room" />
						<div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-3">
							<ToolField label={`Length (${u.long})`} inputMode="decimal" autoComplete="off" value={length} onChange={(e) => setLength(e.target.value)} />
							<ToolField label={`Width (${u.long})`} inputMode="decimal" autoComplete="off" value={width} onChange={(e) => setWidth(e.target.value)} />
							<ToolField label={`Wall height (${u.long})`} inputMode="decimal" autoComplete="off" value={height} onChange={(e) => setHeight(e.target.value)} />
						</div>
						<div className="flex items-center gap-3">
							<Switch id="paint-ceiling" checked={ceiling} onCheckedChange={setCeiling} />
							<Label htmlFor="paint-ceiling">Paint the ceiling too</Label>
						</div>
						<div className="grid grid-cols-2 items-end gap-3">
							<ToolField label="Doors" inputMode="numeric" autoComplete="off" value={doors} onChange={(e) => setDoors(e.target.value)} />
							<ToolField label={`One door (${u.area})`} inputMode="decimal" autoComplete="off" value={doorArea} onChange={(e) => setDoorArea(e.target.value)} />
							<ToolField label="Windows" inputMode="numeric" autoComplete="off" value={windows} onChange={(e) => setWindows(e.target.value)} />
							<ToolField label={`One window (${u.area})`} inputMode="decimal" autoComplete="off" value={windowArea} onChange={(e) => setWindowArea(e.target.value)} />
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Paint" />
						<div className="grid grid-cols-2 items-end gap-3">
							<ToolField label="Coats" inputMode="numeric" autoComplete="off" value={coats} onChange={(e) => setCoats(e.target.value)} />
							<ToolField label={`Coverage (${u.area} per ${u.vol})`} inputMode="decimal" autoComplete="off" value={coverage} onChange={(e) => setCoverage(e.target.value)} />
							<ToolField label={`Tin size (${u.vol})`} inputMode="decimal" autoComplete="off" value={canSize} onChange={(e) => setCanSize(e.target.value)} />
							<ToolField label="Price per tin, optional" inputMode="decimal" autoComplete="off" value={canPrice} onChange={(e) => setCanPrice(e.target.value)} />
						</div>
						<p className="text-xs text-(--color-text-secondary)">Coverage is for one coat and is printed on the tin. Bare plaster and rough walls take more paint, so lower the number for them.</p>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="Paint needed" />
						{!r ? <CalcError>{error}</CalcError> : <CalcResult label={`For ${coats} ${coats.trim() === "1" ? "coat" : "coats"}`} value={`${plain(r.volume, imperial ? 2 : 1)} ${u.volume}`} rows={rows} />}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
