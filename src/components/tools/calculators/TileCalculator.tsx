"use client";

import { useState } from "react";
import { Grid3x3 } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { FT, FT2, INCH, UnitMemory, ceilCount, parseMeasure, unitSize, type UnitSystem } from "@/lib/calculators/building";
import { MAX_AMOUNT, money, plain, readOr } from "@/lib/calculators/daily-money";
import { estimateTiles } from "@/lib/calculators/tile";
import { CalcError, CalcResult } from "./CalcResult";

const UNIT_TABS = [
	{ value: "imperial", label: "Feet and inches" },
	{ value: "metric", label: "Metric" },
];

export default function TileCalculator() {
	const [units, setUnits] = useState<UnitSystem>("imperial");
	const [length, setLength] = useState("12");
	const [width, setWidth] = useState("10");
	const [leaveOut, setLeaveOut] = useState("0");
	const [tileLength, setTileLength] = useState("12");
	const [tileWidth, setTileWidth] = useState("12");
	const [gap, setGap] = useState("1/8");
	const [extra, setExtra] = useState("10");
	const [perBox, setPerBox] = useState("");
	const [boxPrice, setBoxPrice] = useState("");
	const [memory] = useState(() => new UnitMemory());

	const imperial = units === "imperial";
	const u = imperial ? { long: "ft", area: "sq ft", tile: "in", gap: "in" } : { long: "m", area: "m²", tile: "cm", gap: "mm" };

	const switchUnits = (next: UnitSystem) => {
		if (next === units) return;
		const long = (key: string, t: string) => memory.convert(key, t, unitSize("long", units), unitSize("long", next), 3);
		const tile = (key: string, t: string) => memory.convert(key, t, unitSize("small", units, "cm"), unitSize("small", next, "cm"), 2);
		setLength(long("length", length));
		setWidth(long("width", width));
		setLeaveOut(memory.convert("leaveOut", leaveOut, unitSize("area", units), unitSize("area", next), 2));
		setTileLength(tile("tileLength", tileLength));
		setTileWidth(tile("tileWidth", tileWidth));
		setGap(memory.convert("gap", gap, unitSize("small", units), unitSize("small", next), next === "imperial" ? 3 : 1));
		setUnits(next);
	};

	const L = parseMeasure(length);
	const W = parseMeasure(width);
	const out = parseMeasure(leaveOut);
	const tl = parseMeasure(tileLength);
	const tw = parseMeasure(tileWidth);
	const g = parseMeasure(gap);
	const x = parseMeasure(extra);
	const box = readOr(perBox, 0);
	const cost = readOr(boxPrice, 0);

	const long = imperial ? FT : 1;
	const small = imperial ? INCH : 0.01;
	const gapSize = imperial ? INCH : 0.001;

	let error: string | null = null;
	if (!L || !W) error = "Enter the length and width of the area as numbers above 0.";
	else if (L * long > 1000 || W * long > 1000) error = "That is more than 1 km across. Check the units.";
	else if (out === null || out >= L * W) error = "The area to leave out has to be smaller than the floor or wall.";
	else if (!tl || !tw || tl * small < 0.005 || tw * small < 0.005) error = "Enter the tile length and width as numbers above 0.";
	else if (g === null || g * gapSize > 0.05) error = `Enter the grout gap in ${u.gap}, up to ${imperial ? "2 in" : "50 mm"}.`;
	else if (x === null || x > 100) error = "Enter the extra as a percentage from 0 to 100.";
	else if (box === null || box < 0 || !Number.isInteger(box)) error = "Enter tiles per box as a whole number, or leave it empty.";
	else if (cost === null || cost < 0 || cost > MAX_AMOUNT) error = "Enter the price per box as a number, or leave it empty.";

	const r =
		error || !L || !W || !tl || !tw || out === null || g === null || x === null
			? null
			: estimateTiles({
					length: L * long,
					width: W * long,
					leaveOut: out * long * long,
					tileLength: tl * small,
					tileWidth: tw * small,
					gap: g * gapSize,
					extraPercent: x,
				});

	const rows: [string, string][] = [];
	if (r) {
		rows.push(["Area to tile", imperial ? `${plain(r.area / FT2, 1)} sq ft` : `${plain(r.area, 2)} m²`]);
		rows.push(["Tiles by area alone", plain(r.exact, 1)]);
		if (box) {
			const boxes = ceilCount(r.toBuy / box);
			rows.push(["Boxes", plain(boxes, 0)], ["Tiles in those boxes", plain(boxes * box, 0)]);
			if (cost) rows.push(["Cost", money(boxes * cost)]);
		}
		if (out === 0) rows.push(["Straight layout", `${r.columns} × ${r.rows} = ${plain(r.gridTiles, 0)}`], ["Of those, uncut", plain(r.wholeTiles, 0)]);
	}
	const short = r && out === 0 && r.gridTiles > r.toBuy;

	return (
		<ToolShell>
			<ToolModeTabs tabs={UNIT_TABS} value={units} onChange={(v) => switchUnits(v as UnitSystem)} ariaLabel="Units" />
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Grid3x3 className="h-4 w-4" aria-hidden="true" />} title="Floor or wall" subtitle={imperial ? "Fractions such as 10 1/2 work in every size box." : undefined} />
						<div className="grid grid-cols-2 items-end gap-3">
							<ToolField label={`Length (${u.long})`} inputMode="decimal" autoComplete="off" value={length} onChange={(e) => setLength(e.target.value)} />
							<ToolField label={`Width or height (${u.long})`} inputMode="decimal" autoComplete="off" value={width} onChange={(e) => setWidth(e.target.value)} />
						</div>
						<ToolField label={`Area to leave out (${u.area})`} inputMode="decimal" autoComplete="off" value={leaveOut} onChange={(e) => setLeaveOut(e.target.value)} hint="A kitchen island, a bath, a window." />
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Tile" />
						<div className="grid grid-cols-2 items-end gap-3">
							<ToolField label={`Tile length (${u.tile})`} inputMode="decimal" autoComplete="off" value={tileLength} onChange={(e) => setTileLength(e.target.value)} />
							<ToolField label={`Tile width (${u.tile})`} inputMode="decimal" autoComplete="off" value={tileWidth} onChange={(e) => setTileWidth(e.target.value)} />
							<ToolField label={`Grout gap (${u.gap})`} inputMode="decimal" autoComplete="off" value={gap} onChange={(e) => setGap(e.target.value)} />
							<ToolField label="Extra tiles (%)" inputMode="decimal" autoComplete="off" value={extra} onChange={(e) => setExtra(e.target.value)} />
							<ToolField label="Tiles per box, optional" inputMode="numeric" autoComplete="off" value={perBox} onChange={(e) => setPerBox(e.target.value)} />
							<ToolField label="Price per box, optional" inputMode="decimal" autoComplete="off" value={boxPrice} onChange={(e) => setBoxPrice(e.target.value)} />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="Tiles needed" />
						{!r ? (
							<CalcError>{error}</CalcError>
						) : (
							<>
								<CalcResult label="Buy" value={`${plain(r.toBuy, 0)} tiles`} detail={x ? `including ${plain(x, 1)}% for cuts and breakage.` : "with nothing added for cuts or breakage."} rows={rows} />
								{short && (
									<p className="text-sm">
										A straight layout from one corner touches {plain(r.gridTiles, 0)} tiles, more than the {plain(r.toBuy, 0)} above. You will need the higher number unless offcuts can be reused on the other side.
									</p>
								)}
							</>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
