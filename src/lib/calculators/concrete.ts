// Concrete volume, premix bags and site-mix quantities.
// Every length is held in metres and every volume in cubic metres.

export const M_PER_FT = 0.3048;
export const M_PER_IN = 0.0254;
export const M3_PER_FT3 = M_PER_FT ** 3;
export const M3_PER_YD3 = M3_PER_FT3 * 27;
export const KG_PER_LB = 0.45359237;

export type UnitSystem = "imperial" | "metric";

/** `long` is entered as feet + inches or metres, `short` as inches or centimetres. */
export interface DimensionSpec {
	key: string;
	label: string;
	size: "long" | "short";
	optional?: boolean;
}

export type ShapeId = "slab" | "footing" | "round" | "rect" | "steps" | "wall" | "curb";

export interface ShapeSpec {
	id: ShapeId;
	name: string;
	/** Says how the shape is measured. */
	note: string;
	dimensions: DimensionSpec[];
	/** True when the shape needs a number of steps. */
	counted?: boolean;
	/** Volume of one piece in cubic metres. */
	volume: (d: Record<string, number>, count: number) => number;
}

export const SHAPES: ShapeSpec[] = [
	{
		id: "slab",
		name: "Slab or patio",
		note: "Length × width × thickness.",
		dimensions: [
			{ key: "length", label: "Length", size: "long" },
			{ key: "width", label: "Width", size: "long" },
			{ key: "thickness", label: "Thickness", size: "short" },
		],
		volume: (d) => d.length * d.width * d.thickness,
	},
	{
		id: "footing",
		name: "Strip footing",
		note: "Use the total run of the trench, and count each corner once.",
		dimensions: [
			{ key: "length", label: "Total length", size: "long" },
			{ key: "width", label: "Width", size: "short" },
			{ key: "depth", label: "Depth", size: "short" },
		],
		volume: (d) => d.length * d.width * d.depth,
	},
	{
		id: "round",
		name: "Round column or post hole",
		note: "Also for tube forms and round pads. Measure the full width across, not the radius; height is the depth of a hole.",
		dimensions: [
			{ key: "diameter", label: "Diameter", size: "short" },
			{ key: "height", label: "Height", size: "long" },
		],
		volume: (d) => (Math.PI * d.diameter ** 2 * d.height) / 4,
	},
	{
		id: "rect",
		name: "Square column or pad",
		note: "For a square column enter the same size for both sides.",
		dimensions: [
			{ key: "sideA", label: "Side A", size: "short" },
			{ key: "sideB", label: "Side B", size: "short" },
			{ key: "height", label: "Height", size: "long" },
		],
		volume: (d) => d.sideA * d.sideB * d.height,
	},
	{
		id: "steps",
		name: "Steps",
		note: "Solid steps on the ground. Each step has one rise and one tread; the landing is any extra depth behind the top tread.",
		dimensions: [
			{ key: "rise", label: "Rise per step", size: "short" },
			{ key: "tread", label: "Tread depth", size: "short" },
			{ key: "width", label: "Width of steps", size: "long" },
			{ key: "landing", label: "Landing depth", size: "long", optional: true },
		],
		counted: true,
		// Step i is i rises tall, so the profile is rise x tread x (1 + 2 + ... + n).
		volume: (d, n) => d.width * d.rise * ((d.tread * n * (n + 1)) / 2 + (d.landing ?? 0) * n),
	},
	{
		id: "wall",
		name: "Wall",
		note: "Length × height × thickness. Openings are not taken out.",
		dimensions: [
			{ key: "length", label: "Length", size: "long" },
			{ key: "height", label: "Height", size: "long" },
			{ key: "thickness", label: "Thickness", size: "short" },
		],
		volume: (d) => d.length * d.height * d.thickness,
	},
	{
		id: "curb",
		name: "Curb and gutter",
		note: "Curb height is measured from the top of the gutter. Leave gutter width empty for a plain curb.",
		dimensions: [
			{ key: "length", label: "Length", size: "long" },
			{ key: "curbWidth", label: "Curb thickness", size: "short" },
			{ key: "curbHeight", label: "Curb height", size: "short" },
			{ key: "gutterWidth", label: "Gutter width", size: "short", optional: true },
			{ key: "gutterThickness", label: "Gutter thickness", size: "short", optional: true },
		],
		volume: (d) =>
			d.length *
			(d.curbWidth * (d.curbHeight + (d.gutterThickness ?? 0)) + (d.gutterWidth ?? 0) * (d.gutterThickness ?? 0)),
	},
];

export function shapeSpec(id: ShapeId): ShapeSpec {
	return SHAPES.find((s) => s.id === id) ?? SHAPES[0];
}

/** Reads "3.5", "3 1/2", "1/2" or "3,5". Empty is 0, anything else unreadable is null. */
export function parseMeasure(text: string): number | null {
	const raw = text.trim().replace(",", ".");
	if (raw === "") return 0;
	const mixed = raw.match(/^(?:(\d+)[\s-]+)?(\d+)\/(\d+)$/);
	if (mixed) {
		const bottom = Number(mixed[3]);
		return bottom === 0 ? null : Number(mixed[1] ?? 0) + Number(mixed[2]) / bottom;
	}
	return /^(\d+(\.\d*)?|\.\d+)$/.test(raw) ? Number(raw) : null;
}

/** What someone typed for one dimension: `main` is ft, m, in or cm; `inches` goes with feet. */
export interface Entry {
	main: string;
	inches?: string;
}

/** Length in metres, or null if a box cannot be read. */
export function toMetres(entry: Entry, size: "long" | "short", units: UnitSystem): number | null {
	const main = parseMeasure(entry.main);
	if (main === null) return null;
	if (units === "metric") return size === "long" ? main : main / 100;
	if (size === "short") return main * M_PER_IN;
	const inches = parseMeasure(entry.inches ?? "");
	return inches === null ? null : main * M_PER_FT + inches * M_PER_IN;
}

export function tidy(value: number, decimals: number): string {
	return String(Number(value.toFixed(decimals)));
}

/** Rewrites an entry in the other unit system, so switching units keeps the job. */
export function convertEntry(entry: Entry, size: "long" | "short", from: UnitSystem, to: UnitSystem): Entry {
	if (from === to) return entry;
	if (entry.main.trim() === "" && (entry.inches ?? "").trim() === "") return { main: "", inches: "" };
	const metres = toMetres(entry, size, from);
	if (metres === null) return entry;
	if (to === "metric") return { main: size === "long" ? tidy(metres, 4) : tidy(metres * 100, 2), inches: "" };
	if (size === "short") return { main: tidy(metres / M_PER_IN, 2), inches: "" };
	const totalInches = Number((metres / M_PER_IN).toFixed(2));
	const feet = Math.floor(totalInches / 12);
	return { main: String(feet), inches: tidy(totalInches - feet * 12, 2) };
}

export interface ConcreteItem {
	id: number;
	shape: ShapeId;
	entries: Record<string, Entry>;
	quantity: string;
	steps: string;
}

/** Past this a dimension is a typing slip, not a building. */
const MAX_METRES = 10_000;

/** Volume of the item in cubic metres, or the reason it cannot be worked out. */
export function itemVolume(item: ConcreteItem, units: UnitSystem): { volume: number } | { error: string } {
	const spec = shapeSpec(item.shape);
	const d: Record<string, number> = {};
	for (const dim of spec.dimensions) {
		const metres = toMetres(item.entries[dim.key] ?? { main: "" }, dim.size, units);
		if (metres === null) return { error: `${dim.label} is not a number. Type it like 4, 3.5 or 3 1/2.` };
		if (metres === 0 && !dim.optional) return { error: `Enter ${dim.label.toLowerCase()}.` };
		if (metres > MAX_METRES) return { error: `${dim.label} is too large. Check the units.` };
		d[dim.key] = metres;
	}
	if (item.shape === "curb" && d.gutterWidth > 0 && d.gutterThickness === 0) return { error: "Enter gutter thickness." };
	const quantity = Number(item.quantity);
	if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10_000) return { error: "Quantity must be a whole number from 1 to 10,000." };
	let count = 1;
	if (spec.counted) {
		count = Number(item.steps);
		if (!Number.isInteger(count) || count < 1 || count > 200) return { error: "Number of steps must be a whole number from 1 to 200." };
	}
	return { volume: spec.volume(d, count) * quantity };
}

// ---------------------------------------------------------------------------
// Premix bags
// ---------------------------------------------------------------------------

export interface BagSize {
	id: string;
	label: string;
	/** Mixed concrete from one bag, in cubic metres. */
	yieldM3: number;
	system: UnitSystem;
}

// 40 to 90 lb: QUIKRETE Concrete Mix No. 1101 data sheet.
// 30 kg: Sakrete Concrete Mix data sheet, Sika Canada (0.014 m3).
// 20 kg: MaxPRO Concrete Mix data sheet, Australia (108 bags to a cubic metre).
export const BAG_SIZES: BagSize[] = [
	{ id: "40lb", label: "40 lb", yieldM3: 0.3 * M3_PER_FT3, system: "imperial" },
	{ id: "50lb", label: "50 lb", yieldM3: 0.375 * M3_PER_FT3, system: "imperial" },
	{ id: "60lb", label: "60 lb", yieldM3: 0.45 * M3_PER_FT3, system: "imperial" },
	{ id: "80lb", label: "80 lb", yieldM3: 0.6 * M3_PER_FT3, system: "imperial" },
	{ id: "90lb", label: "90 lb", yieldM3: 0.675 * M3_PER_FT3, system: "imperial" },
	{ id: "20kg", label: "20 kg", yieldM3: 1 / 108, system: "metric" },
	{ id: "30kg", label: "30 kg", yieldM3: 0.014, system: "metric" },
];

/** Whole bags for a volume. The tiny allowance stops 10.0000001 becoming 11. */
export function bagsFor(volumeM3: number, yieldM3: number): number {
	return Math.ceil(volumeM3 / yieldM3 - 1e-6);
}

// ---------------------------------------------------------------------------
// Site mix
// ---------------------------------------------------------------------------

export interface MixRatio {
	cement: number;
	sand: number;
	aggregate: number;
}

export const NOMINAL_MIXES: { id: string; ratio: MixRatio }[] = [
	{ id: "1:1.5:3", ratio: { cement: 1, sand: 1.5, aggregate: 3 } },
	{ id: "1:2:4", ratio: { cement: 1, sand: 2, aggregate: 4 } },
	{ id: "1:3:6", ratio: { cement: 1, sand: 3, aggregate: 6 } },
];

export const DRY_VOLUME_FACTOR = 1.54;

export interface CementBag {
	id: string;
	label: string;
	kg: number;
	/** Loose bulk density used for this bag, kg per cubic metre. */
	density: number;
}

// 1440 kg/m3 for ordinary cement: IS 875 (Part 1), Table 1.
// A US 94 lb bag is labelled as one cubic foot, which is 1506 kg/m3.
export const CEMENT_BAGS: CementBag[] = [
	{ id: "50kg", label: "50 kg", kg: 50, density: 1440 },
	{ id: "25kg", label: "25 kg", kg: 25, density: 1440 },
	{ id: "94lb", label: "94 lb", kg: 94 * KG_PER_LB, density: (94 * KG_PER_LB) / M3_PER_FT3 },
];

/** Loose, dry sand and gravel, kg per cubic metre: upper figure for dry sand and loose gravel in IS 875 (Part 1). */
export const LOOSE_AGGREGATE_DENSITY = 1600;

/** Typical weight of cured plain concrete, kg per cubic metre (IS 875 gives 2240 to 2400). */
export const CONCRETE_DENSITY = 2400;

export interface SiteMixResult {
	dryVolume: number;
	cementKg: number;
	/** Exact figure; round up to buy. */
	cementBags: number;
	sandM3: number;
	aggregateM3: number;
	sandKg: number;
	aggregateKg: number;
}

export function siteMix(
	volumeM3: number,
	ratio: MixRatio,
	dryFactor: number,
	cementDensity: number,
	bagKg: number,
	aggregateDensity = LOOSE_AGGREGATE_DENSITY,
): SiteMixResult {
	const dryVolume = volumeM3 * dryFactor;
	const part = dryVolume / (ratio.cement + ratio.sand + ratio.aggregate);
	const cementKg = part * ratio.cement * cementDensity;
	const sandM3 = part * ratio.sand;
	const aggregateM3 = part * ratio.aggregate;
	return {
		dryVolume,
		cementKg,
		cementBags: cementKg / bagKg,
		sandM3,
		aggregateM3,
		sandKg: sandM3 * aggregateDensity,
		aggregateKg: aggregateM3 * aggregateDensity,
	};
}

/** Next quarter of a yard or metre, never below the exact figure. */
export function roundUpToQuarter(value: number): number {
	return Math.ceil(value * 4 - 1e-6) / 4;
}
