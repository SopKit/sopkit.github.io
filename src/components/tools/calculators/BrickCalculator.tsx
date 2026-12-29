"use client";

import { useState } from "react";
import { BrickWall } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BRICK_SIZES, estimateBricks } from "@/lib/calculators/brick";
import { FT2, FT3, INCH, UnitMemory, parseMeasure, unitSize, type UnitSystem } from "@/lib/calculators/building";
import { plain } from "@/lib/calculators/daily-money";
import { CalcError, CalcResult } from "./CalcResult";

const UNIT_TABS = [
	{ value: "imperial", label: "Feet and inches" },
	{ value: "metric", label: "Metric" },
];
const CEMENT_BAGS = [
	{ id: "50kg", label: "50 kg bags", kg: 50 },
	{ id: "25kg", label: "25 kg bags", kg: 25 },
	{ id: "94lb", label: "94 lb bags", kg: 94 * 0.45359237 },
];
const MAX_METRES = 10_000;

/** A brick size in the units on screen: thousandths of an inch or tenths of a millimetre are enough. */
const shown = (mm: number, units: UnitSystem) => String(Number((units === "imperial" ? mm / 25.4 : mm).toFixed(units === "imperial" ? 3 : 1)));

export default function BrickCalculator() {
	const [units, setUnits] = useState<UnitSystem>("imperial");
	const [length, setLength] = useState("20");
	const [height, setHeight] = useState("8");
	const [openings, setOpenings] = useState("21");
	const [layers, setLayers] = useState("1");
	const [preset, setPreset] = useState("us-modular");
	const [brick, setBrick] = useState({ length: "7.625", width: "3.625", height: "2.25", joint: "0.375" });
	const [brickExtra, setBrickExtra] = useState("5");
	const [mortarExtra, setMortarExtra] = useState("15");
	const [sandParts, setSandParts] = useState("4");
	const [bag, setBag] = useState("50kg");
	const [memory] = useState(() => new UnitMemory());

	const imperial = units === "imperial";
	const u = imperial ? { long: "ft", area: "sq ft", small: "in" } : { long: "m", area: "m²", small: "mm" };

	const switchUnits = (next: UnitSystem) => {
		if (next === units) return;
		setLength(memory.convert("length", length, unitSize("long", units), unitSize("long", next), 3));
		setHeight(memory.convert("height", height, unitSize("long", units), unitSize("long", next), 3));
		setOpenings(memory.convert("openings", openings, unitSize("area", units), unitSize("area", next), 3));
		const size = BRICK_SIZES.find((b) => b.id === preset);
		if (size) fillBrick(size, next);
		else {
			const small = (key: string, text: string) => memory.convert(key, text, unitSize("small", units), unitSize("small", next), next === "imperial" ? 3 : 1);
			setBrick({ length: small("brickLength", brick.length), width: small("brickWidth", brick.width), height: small("brickHeight", brick.height), joint: small("joint", brick.joint) });
		}
		setUnits(next);
	};

	function fillBrick(size: (typeof BRICK_SIZES)[number], system: UnitSystem) {
		setBrick({ length: shown(size.length, system), width: shown(size.width, system), height: shown(size.height, system), joint: shown(size.joint, system) });
	}

	const editBrick = (key: keyof typeof brick, text: string) => {
		setPreset("custom");
		setBrick((b) => ({ ...b, [key]: text }));
	};

	const long = unitSize("long", units);
	const L = parseMeasure(length);
	const H = parseMeasure(height);
	const O = parseMeasure(openings);
	const small = [brick.length, brick.width, brick.height, brick.joint].map(parseMeasure);
	const bx = parseMeasure(brickExtra);
	const mx = parseMeasure(mortarExtra);

	let error: string | null = null;
	if (!L || !H) error = "Enter the wall length and height as numbers above 0.";
	else if (L * long > MAX_METRES || H * long > MAX_METRES) error = "That wall is longer than 10 km. Check the units.";
	else if (O === null) error = "Enter the area of doors and windows as a number, or 0.";
	else if (O >= L * H) error = "The doors and windows are as large as the wall. Check the opening area.";
	else if (small.some((n) => n === null) || !small[0] || !small[1] || !small[2]) error = "Enter the brick length, depth and height as numbers above 0.";
	else if (bx === null || bx > 100 || mx === null || mx > 100) error = "Enter the extras as percentages from 0 to 100.";

	const s = unitSize("small", units);
	const job =
		error || !L || !H || O === null || bx === null || mx === null
			? null
			: estimateBricks({
					netArea: (L * H - O) * (imperial ? FT2 : 1),
					length: (small[0] ?? 0) * s,
					width: (small[1] ?? 0) * s,
					height: (small[2] ?? 0) * s,
					joint: (small[3] ?? 0) * s,
					layers: Number(layers),
					brickExtraPercent: bx,
					mortarExtraPercent: mx,
					sandParts: Number(sandParts),
				});
	const bagSize = CEMENT_BAGS.find((b) => b.id === bag) ?? CEMENT_BAGS[0];
	const volume = (m3: number) => (imperial ? `${plain(m3 / FT3, 1)} cu ft` : `${plain(m3, 3)} m³`);

	return (
		<ToolShell>
			<ToolModeTabs tabs={UNIT_TABS} value={units} onChange={(v) => switchUnits(v as UnitSystem)} ariaLabel="Units" />
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<BrickWall className="h-4 w-4" aria-hidden="true" />} title="Wall" />
						<div className="grid grid-cols-2 items-end gap-3">
							<ToolField label={`Wall length (${u.long})`} inputMode="decimal" autoComplete="off" value={length} onChange={(e) => setLength(e.target.value)} />
							<ToolField label={`Wall height (${u.long})`} inputMode="decimal" autoComplete="off" value={height} onChange={(e) => setHeight(e.target.value)} />
						</div>
						<ToolField label={`Doors and windows (${u.area})`} inputMode="decimal" autoComplete="off" value={openings} onChange={(e) => setOpenings(e.target.value)} hint={imperial ? "Area to leave out. A 3 ft by 7 ft door is 21 sq ft." : "Area to leave out. A 0.9 m by 2.1 m door is 1.89 m²."} />
						<ToolField label="Wall thickness" fieldId="bc-layers">
							<Select value={layers} onValueChange={setLayers}>
								<SelectTrigger id="bc-layers" className="w-full">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="1">Half brick (one layer, veneer or single skin)</SelectItem>
									<SelectItem value="2">One brick (two layers)</SelectItem>
									<SelectItem value="3">One and a half bricks (three layers)</SelectItem>
								</SelectContent>
							</Select>
						</ToolField>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Brick and joint" subtitle="Use the real size of the brick, without mortar." />
						<ToolField label="Brick size" fieldId="bc-size">
							<Select
								value={preset}
								onValueChange={(v) => {
									setPreset(v);
									const size = BRICK_SIZES.find((b) => b.id === v);
									if (size) fillBrick(size, units);
								}}
							>
								<SelectTrigger id="bc-size" className="w-full">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{BRICK_SIZES.map((b) => (
										<SelectItem key={b.id} value={b.id}>
											{b.label}
										</SelectItem>
									))}
									<SelectItem value="custom">Other (type the size below)</SelectItem>
								</SelectContent>
							</Select>
						</ToolField>
						<div className="grid grid-cols-2 items-end gap-3">
							<ToolField label={`Brick length (${u.small})`} inputMode="decimal" autoComplete="off" value={brick.length} onChange={(e) => editBrick("length", e.target.value)} />
							<ToolField label={`Brick depth (${u.small})`} inputMode="decimal" autoComplete="off" value={brick.width} onChange={(e) => editBrick("width", e.target.value)} />
							<ToolField label={`Brick height (${u.small})`} inputMode="decimal" autoComplete="off" value={brick.height} onChange={(e) => editBrick("height", e.target.value)} />
							<ToolField label={`Mortar joint (${u.small})`} inputMode="decimal" autoComplete="off" value={brick.joint} onChange={(e) => editBrick("joint", e.target.value)} />
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Extras and mortar mix" />
						<div className="grid grid-cols-2 items-end gap-3">
							<ToolField label="Extra bricks (%)" inputMode="decimal" autoComplete="off" value={brickExtra} onChange={(e) => setBrickExtra(e.target.value)} />
							<ToolField label="Extra mortar (%)" inputMode="decimal" autoComplete="off" value={mortarExtra} onChange={(e) => setMortarExtra(e.target.value)} />
							<ToolField label="Cement : sand" fieldId="bc-mix">
								<Select value={sandParts} onValueChange={setSandParts}>
									<SelectTrigger id="bc-mix" className="w-full">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{["3", "4", "5", "6"].map((n) => (
											<SelectItem key={n} value={n}>{`1 : ${n}`}</SelectItem>
										))}
									</SelectContent>
								</Select>
							</ToolField>
							<ToolField label="Cement sold in" fieldId="bc-bag">
								<Select value={bag} onValueChange={setBag}>
									<SelectTrigger id="bc-bag" className="w-full">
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
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="What to buy" />
						{!job || bx === null ? (
							<CalcError>{error}</CalcError>
						) : (
							<CalcResult
								label="Bricks"
								value={plain(job.toBuy, 0)}
								detail={bx > 0 ? `${plain(job.laid, 0)} in the wall, plus ${plain(bx, 1)}% for breakage and cuts.` : "with nothing added for breakage."}
								rows={[
									["Wall area to build", imperial ? `${plain((L ?? 0) * (H ?? 0) - (O ?? 0), 1)} sq ft` : `${plain((L ?? 0) * (H ?? 0) - (O ?? 0), 2)} m²`],
									[imperial ? "Bricks per sq ft" : "Bricks per m²", plain(imperial ? job.bricksPerSquareMetre * FT2 : job.bricksPerSquareMetre, 2)],
									["Wall thickness", imperial ? `${plain(job.thickness / INCH, 2)} in` : `${plain(job.thickness * 1000, 1)} mm`],
									["Mortar, with extra", volume(job.mortar)],
									["Cement", `${plain(Math.ceil(job.cementKg / bagSize.kg), 0)} × ${bagSize.label.replace(" bags", "")}`],
									["Sand, loose and dry", volume(job.sandVolume)],
								]}
								note="An estimate for solid bricks. Bricks with holes or a deep frog take some mortar into the hollow, so add more there."
							/>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
