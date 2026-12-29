/**
 * Unit sets behind the /<quantity>-converter pages.
 *
 * Every factor is an exact fraction. They follow NIST Special Publication 811
 * (2008), Appendix B, and the SI Brochure (BIPM, 9th edition) for the prefixes
 * and the electronvolt. Units that NIST prints rounded (pound, psi, horsepower)
 * are built from their definitions instead, so nothing is rounded twice.
 */

import { add, dec, div, mul, rat, sub, type Rational } from "./rational";

export type UnitPreset =
	| "length"
	| "mass"
	| "temperature"
	| "area"
	| "volume"
	| "speed"
	| "time"
	| "angle"
	| "pressure"
	| "energy"
	| "power"
	| "frequency"
	| "digital"
	| "torque"
	| "current"
	| "voltage"
	| "charge"
	| "illuminance"
	| "flowVolume"
	| "pace"
	| "dimensionless"
	| "typography"
	| "reactivePower"
	| "apparentPower"
	| "fuelEconomy";

/** How a unit's value is typed and shown when plain decimals are not the habit. */
export type UnitStyle = "clock";

export interface UnitDef {
	id: string;
	label: string;
	symbol: string;
	/** Null when the value has no counterpart, such as the period of 0 Hz. */
	toBase: (v: Rational) => Rational | null;
	fromBase: (v: Rational) => Rational | null;
	/** What the unit is defined as, in words a reader can check. */
	basis?: string;
	/** True when the factor itself is rounded or rests on an assumption. */
	approximate?: boolean;
	style?: UnitStyle;
}

export interface PresetDef {
	title: string;
	units: UnitDef[];
	from: string;
	to: string;
	value: string;
	/** Amounts for the short table under the result. `any` serves units without a list of their own. */
	common?: { any: string[] } & Record<string, string[]>;
}

type Extra = Pick<UnitDef, "basis" | "approximate" | "style">;

/** A unit worth `factor` base units. */
function linear(id: string, label: string, symbol: string, factor: Rational | string, extra: Extra = {}): UnitDef {
	const f = typeof factor === "string" ? dec(factor) : factor;
	return { id, label, symbol, toBase: (v) => mul(v, f), fromBase: (v) => div(v, f), ...extra };
}

/** A unit that shrinks as the base grows: period against frequency, pace against speed. */
function inverse(id: string, label: string, symbol: string, factor: Rational | string, extra: Extra = {}): UnitDef {
	const f = typeof factor === "string" ? dec(factor) : factor;
	const flip = (v: Rational) => (v.n === 0n ? null : div(f, v));
	return { id, label, symbol, toBase: flip, fromBase: flip, ...extra };
}

/** Pi to 50 digits, far beyond what is shown. */
const PI = dec("3.14159265358979323846264338327950288419716939937510");

const FOOT = dec("0.3048");
const INCH = dec("0.0254");
const MILE = dec("1609.344");
const POUND = dec("0.45359237");
const GRAVITY = dec("9.80665");
const POUND_FORCE = mul(POUND, GRAVITY);
const FOOT_POUND = mul(FOOT, POUND_FORCE);
const BTU_IT = dec("1055.05585262");
const US_GALLON = mul(rat(231), mul(INCH, mul(INCH, INCH)));
const UK_GALLON = dec("0.00454609");
const CUBIC_FOOT = mul(FOOT, mul(FOOT, FOOT));
const MMHG = dec("133.322387415");
const ACRE = mul(rat(43560), mul(FOOT, FOOT));
/** Mean year of the Gregorian calendar: 146,097 days in 400 years. */
const MEAN_YEAR = mul(dec("365.2425"), rat(86400));
const ROUND_AMOUNTS = ["1", "2", "5", "10", "20", "50", "100"];
const square = (v: Rational) => mul(v, v);
const per = (v: Rational, divisor: number) => div(v, rat(divisor));

export const UNIT_PRESETS: Record<UnitPreset, PresetDef> = {
	length: {
		title: "Length converter",
		from: "in",
		to: "cm",
		value: "1",
		units: [
			linear("nm", "Nanometer", "nm", "1e-9"),
			linear("um", "Micrometer (micron)", "µm", "1e-6"),
			linear("mm", "Millimeter", "mm", "0.001"),
			linear("cm", "Centimeter", "cm", "0.01"),
			linear("m", "Meter", "m", "1"),
			linear("km", "Kilometer", "km", "1000"),
			linear("in", "Inch", "in", INCH, { basis: "1 in is defined as 25.4 mm" }),
			linear("ft", "Foot", "ft", FOOT, { basis: "1 ft is 12 in, 0.3048 m" }),
			linear("yd", "Yard", "yd", "0.9144", { basis: "1 yd is defined as 0.9144 m" }),
			linear("mi", "Mile", "mi", MILE, { basis: "1 mi is 5,280 ft, 1,609.344 m" }),
			linear("nmi", "Nautical mile", "nmi", "1852", { basis: "1 nmi is defined as 1,852 m" }),
		],
	},
	mass: {
		title: "Weight and mass converter",
		from: "kg",
		to: "lb",
		value: "1",
		common: {
			any: ROUND_AMOUNTS,
			kg: ["1", "5", "10", "20", "23", "32", "50", "60", "70", "80", "100"],
			lb: ["1", "5", "10", "25", "45", "50", "70", "100", "150", "200"],
			g: ["1", "5", "10", "50", "100", "250", "500", "1000"],
			oz: ["1", "2", "4", "6", "8", "12", "16"],
			st: ["8", "9", "10", "11", "12", "13", "14", "15"],
		},
		units: [
			linear("ug", "Microgram", "µg", "1e-9"),
			linear("mg", "Milligram", "mg", "1e-6"),
			linear("g", "Gram", "g", "0.001"),
			linear("kg", "Kilogram", "kg", "1"),
			linear("q", "Quintal", "q", "100", { basis: "1 quintal is 100 kg" }),
			linear("t", "Tonne (metric ton)", "t", "1000"),
			linear("oz", "Ounce", "oz", per(POUND, 16), { basis: "1 oz is 1/16 lb, 28.349523125 g" }),
			linear("lb", "Pound", "lb", POUND, { basis: "1 lb is defined as 0.45359237 kg" }),
			linear("st", "Stone", "st", mul(POUND, rat(14)), { basis: "1 st is 14 lb" }),
			linear("ton_us", "US ton (short ton)", "US ton", mul(POUND, rat(2000)), { basis: "1 US ton is 2,000 lb" }),
			linear("ton_uk", "UK ton (long ton)", "UK ton", mul(POUND, rat(2240)), { basis: "1 UK ton is 2,240 lb" }),
			linear("ozt", "Troy ounce", "oz t", per(mul(POUND, rat(480)), 7000), { basis: "1 oz t is 480 grains, 31.1034768 g, and 1 lb is 7,000 grains" }),
			linear("ct", "Carat (gems)", "ct", "0.0002", { basis: "1 ct is 0.2 g" }),
		],
	},
	temperature: {
		title: "Temperature converter",
		from: "C",
		to: "F",
		value: "37",
		common: {
			any: ["-40", "0", "10", "20", "30", "37", "100"],
			C: ["-40", "-18", "0", "10", "20", "25", "37", "38", "100", "180", "200", "220"],
			F: ["-40", "0", "32", "50", "68", "77", "98.6", "100.4", "212", "350", "400", "450"],
			K: ["0", "77", "273.15", "293.15", "298.15", "300", "310.15", "373.15"],
			R: ["0", "459.67", "491.67", "527.67", "671.67"],
		},
		units: [
			{ id: "C", label: "Celsius", symbol: "°C", toBase: (v) => v, fromBase: (v) => v, basis: "°F = °C × 9/5 + 32" },
			{
				id: "F",
				label: "Fahrenheit",
				symbol: "°F",
				toBase: (v) => mul(sub(v, rat(32)), rat(5, 9)),
				fromBase: (v) => add(mul(v, rat(9, 5)), rat(32)),
				basis: "°C = (°F − 32) × 5/9",
			},
			{
				id: "K",
				label: "Kelvin",
				symbol: "K",
				toBase: (v) => sub(v, dec("273.15")),
				fromBase: (v) => add(v, dec("273.15")),
				basis: "K = °C + 273.15",
			},
			{
				id: "R",
				label: "Rankine",
				symbol: "°R",
				toBase: (v) => sub(mul(v, rat(5, 9)), dec("273.15")),
				fromBase: (v) => mul(add(v, dec("273.15")), rat(9, 5)),
				basis: "°R = °F + 459.67",
			},
		],
	},
	area: {
		title: "Area converter",
		from: "ft2",
		to: "m2",
		value: "100",
		common: {
			any: ROUND_AMOUNTS,
			ft2: ["100", "250", "500", "750", "1000", "1200", "1500", "2000", "2400"],
			m2: ["10", "25", "50", "75", "100", "150", "200", "500", "1000"],
			yd2: ["50", "100", "150", "200", "250", "300", "500"],
		},
		units: [
			linear("mm2", "Square millimeter", "mm²", "1e-6"),
			linear("cm2", "Square centimeter", "cm²", "1e-4"),
			linear("m2", "Square meter", "m²", "1"),
			linear("ha", "Hectare", "ha", "10000", { basis: "1 ha is 10,000 m²" }),
			linear("km2", "Square kilometer", "km²", "1e6"),
			linear("in2", "Square inch", "in²", square(INCH)),
			linear("ft2", "Square foot", "ft²", square(FOOT), { basis: "1 ft² is 0.3048² m², 0.09290304 m²" }),
			linear("yd2", "Square yard", "yd²", square(dec("0.9144")), { basis: "1 yd² is 9 ft²" }),
			linear("ac", "Acre", "ac", ACRE, { basis: "1 ac is 43,560 ft²" }),
			linear("mi2", "Square mile", "mi²", square(MILE), { basis: "1 mi² is 640 ac" }),
			linear("cent", "Cent or decimal", "cent", per(ACRE, 100), { basis: "1 cent, also called a decimal, is 1/100 ac, 435.6 ft²" }),
			linear("guntha", "Guntha (gunta)", "guntha", per(ACRE, 40), { basis: "1 guntha is 1/40 ac, 1,089 ft²" }),
			linear("kanal", "Kanal, Haryana", "kanal", per(ACRE, 8), { basis: "1 kanal in Haryana is 605 yd², 1/8 ac" }),
			linear("bigha_as", "Bigha, Assam", "bigha", mul(rat(14400), square(FOOT)), { basis: "1 bigha in Assam is 14,400 ft². Other states use other sizes" }),
			linear("bigha_rj", "Bigha, Rajasthan", "bigha", mul(rat(27225), square(FOOT)), { basis: "1 bigha in Rajasthan land rules is 5/8 ac, 27,225 ft². Other states use other sizes" }),
		],
	},
	volume: {
		title: "Volume converter",
		from: "gal_us",
		to: "l",
		value: "1",
		common: {
			any: ROUND_AMOUNTS,
			ml: ["5", "15", "30", "50", "100", "250", "500", "750", "1000"],
			cup_us: ["0.25", "0.5", "0.75", "1", "1.5", "2", "3", "4"],
			gal_us: ["1", "2", "5", "10", "15", "20", "50", "100"],
		},
		units: [
			linear("ml", "Milliliter", "mL", "1e-6"),
			linear("cm3", "Cubic centimeter (cc)", "cm³", "1e-6", { basis: "1 cm³ is 1 mL" }),
			linear("l", "Liter", "L", "0.001"),
			linear("m3", "Cubic meter", "m³", "1"),
			linear("tsp_us", "US teaspoon", "US tsp", per(US_GALLON, 768), { basis: "1 US tsp is 1/768 US gal" }),
			linear("tbsp_us", "US tablespoon", "US tbsp", per(US_GALLON, 256), { basis: "1 US tbsp is 3 US tsp" }),
			linear("floz_us", "US fluid ounce", "US fl oz", per(US_GALLON, 128), { basis: "1 US fl oz is 1/128 US gal" }),
			linear("cup_us", "US cup", "US cup", per(US_GALLON, 16), { basis: "1 US cup is 8 US fl oz, 236.5882365 mL" }),
			linear("pt_us", "US pint", "US pt", per(US_GALLON, 8), { basis: "1 US pt is 16 US fl oz" }),
			linear("qt_us", "US quart", "US qt", per(US_GALLON, 4), { basis: "1 US qt is 1/4 US gal" }),
			linear("gal_us", "US gallon", "US gal", US_GALLON, { basis: "1 US gal is defined as 231 in³, 3.785411784 L" }),
			linear("cup_m", "Metric cup", "metric cup", "0.00025", { basis: "1 metric cup is 250 mL" }),
			linear("floz_uk", "Imperial fluid ounce", "UK fl oz", per(UK_GALLON, 160), { basis: "1 UK fl oz is 1/160 UK gal, 28.4130625 mL" }),
			linear("pt_uk", "Imperial pint", "UK pt", per(UK_GALLON, 8), { basis: "1 UK pt is 1/8 UK gal, 568.26125 mL" }),
			linear("gal_uk", "Imperial gallon", "UK gal", UK_GALLON, { basis: "1 UK gal is defined as 4.54609 L" }),
			linear("in3", "Cubic inch", "in³", mul(INCH, square(INCH))),
			linear("ft3", "Cubic foot", "ft³", CUBIC_FOOT, { basis: "1 ft³ is 1,728 in³" }),
			linear("yd3", "Cubic yard", "yd³", mul(rat(27), CUBIC_FOOT), { basis: "1 yd³ is 27 ft³" }),
			linear("bbl", "Oil barrel", "bbl", mul(rat(42), US_GALLON), { basis: "1 oil barrel is 42 US gal" }),
		],
	},
	speed: {
		title: "Speed converter",
		from: "kmh",
		to: "mph",
		value: "100",
		common: {
			any: ROUND_AMOUNTS,
			kmh: ["10", "20", "30", "40", "50", "60", "80", "100", "120", "130"],
			mph: ["10", "20", "25", "30", "40", "50", "60", "65", "70", "80"],
			kn: ["5", "10", "15", "20", "34", "48", "64", "100"],
			mps: ["1", "2", "5", "10", "15", "20", "30"],
		},
		units: [
			linear("mps", "Meter per second", "m/s", "1"),
			linear("kmh", "Kilometer per hour", "km/h", rat(1000, 3600), { basis: "1 m/s is 3.6 km/h" }),
			linear("mph", "Mile per hour", "mph", per(MILE, 3600), { basis: "1 mph is 1.609344 km/h" }),
			linear("kn", "Knot", "kn", rat(1852, 3600), { basis: "1 kn is 1 nautical mile per hour, 1.852 km/h" }),
			linear("fts", "Foot per second", "ft/s", FOOT),
			linear("fpm", "Foot per minute", "ft/min", per(FOOT, 60), { basis: "1 ft/min is 0.3048 m in 60 s, 0.00508 m/s" }),
		],
	},
	time: {
		title: "Time unit converter",
		from: "min",
		to: "h",
		value: "90",
		common: {
			any: ROUND_AMOUNTS,
			s: ["30", "60", "90", "300", "600", "1800", "3600", "86400"],
			min: ["5", "10", "15", "20", "30", "45", "60", "90", "120", "480"],
			h: ["1", "8", "12", "24", "40", "48", "72", "100", "168"],
			d: ["1", "7", "14", "30", "45", "60", "90", "100", "365"],
			wk: ["1", "2", "4", "8", "12", "26", "40", "52"],
		},
		units: [
			linear("ns", "Nanosecond", "ns", "1e-9"),
			linear("us", "Microsecond", "µs", "1e-6"),
			linear("ms", "Millisecond", "ms", "0.001"),
			linear("s", "Second", "s", "1"),
			linear("min", "Minute", "min", "60"),
			linear("h", "Hour", "h", "3600"),
			linear("d", "Day", "d", "86400", { basis: "1 d is 24 h" }),
			linear("wk", "Week", "wk", "604800"),
			linear("fn", "Fortnight", "fortnight", "1209600", { basis: "1 fortnight is 14 d" }),
			linear("mo", "Average month", "mo", per(MEAN_YEAR, 12), { basis: "1 average month is 365.2425 d ÷ 12, 30.436875 d" }),
			linear("yr", "Year of 365 days", "yr", "31536000", { basis: "1 yr is counted as 365 d, without leap days" }),
			linear("yr_avg", "Average year", "yr (avg)", MEAN_YEAR, { basis: "1 average year is 365.2425 d, the mean of the Gregorian calendar with its leap days" }),
			linear("dec", "Decade", "decade", mul(rat(10), MEAN_YEAR), { basis: "1 decade is 10 average years" }),
			linear("cen", "Century", "century", mul(rat(100), MEAN_YEAR), { basis: "1 century is 100 average years, 36,524.25 d" }),
		],
	},
	angle: {
		title: "Angle converter",
		from: "deg",
		to: "rad",
		value: "90",
		units: [
			linear("deg", "Degree", "°", "1"),
			linear("rad", "Radian", "rad", div(rat(180), PI), { basis: "1 rad is 180/π degrees", approximate: true }),
			linear("pirad", "Multiple of π radians", "π rad", "180", { basis: "π rad is 180°" }),
			linear("grad", "Gradian (gon)", "gon", "0.9", { basis: "1 gon is 1/400 of a turn, 0.9°" }),
			linear("turn", "Turn (revolution)", "tr", "360", { basis: "1 turn is 360°" }),
			linear("arcmin", "Arcminute", "′", rat(1, 60), { basis: "1′ is 1/60 of a degree" }),
			linear("arcsec", "Arcsecond", "″", rat(1, 3600), { basis: "1″ is 1/3600 of a degree" }),
		],
	},
	pressure: {
		title: "Pressure converter",
		from: "psi",
		to: "bar",
		value: "32",
		units: [
			linear("Pa", "Pascal", "Pa", "1"),
			linear("hPa", "Hectopascal (millibar)", "hPa", "100", { basis: "1 hPa is 1 mbar, 100 Pa" }),
			linear("kPa", "Kilopascal", "kPa", "1000"),
			linear("MPa", "Megapascal", "MPa", "1e6"),
			linear("bar", "Bar", "bar", "100000", { basis: "1 bar is defined as 100,000 Pa" }),
			linear("psi", "Pound per square inch", "psi", div(POUND_FORCE, square(INCH)), {
				basis: "1 psi is 0.45359237 kg × 9.80665 m/s² ÷ (0.0254 m)², about 6,894.757 Pa",
			}),
			linear("atm", "Standard atmosphere", "atm", "101325", { basis: "1 atm is defined as 101,325 Pa" }),
			linear("mmHg", "Millimeter of mercury", "mmHg", MMHG, { basis: "1 mmHg is 133.322387415 Pa (conventional mercury)" }),
			linear("torr", "Torr", "Torr", rat(101325, 760), { basis: "1 Torr is 1/760 atm" }),
			linear("inHg", "Inch of mercury", "inHg", mul(MMHG, dec("25.4")), { basis: "1 inHg is 25.4 mmHg" }),
			linear("kgfcm2", "Kilogram-force per cm²", "kgf/cm²", "98066.5", { basis: "1 kgf/cm² is 98,066.5 Pa" }),
		],
	},
	energy: {
		title: "Energy converter",
		from: "kcal",
		to: "kJ",
		value: "500",
		units: [
			linear("J", "Joule", "J", "1"),
			linear("kJ", "Kilojoule", "kJ", "1000"),
			linear("MJ", "Megajoule", "MJ", "1e6"),
			linear("cal", "Calorie (small)", "cal", "4.184", { basis: "1 cal is the thermochemical calorie, 4.184 J" }),
			linear("kcal", "Kilocalorie (food Calorie)", "kcal", "4184", { basis: "1 kcal is 1,000 thermochemical calories, 4,184 J" }),
			linear("Wh", "Watt-hour", "Wh", "3600"),
			linear("kWh", "Kilowatt-hour", "kWh", "3600000", { basis: "1 kWh is 3,600,000 J" }),
			linear("BTU", "British thermal unit (IT)", "BTU", BTU_IT, { basis: "1 BTU (IT) is 1,055.05585262 J" }),
			linear("therm", "US therm", "thm", "105480400", { basis: "1 US therm is 105,480,400 J" }),
			linear("ftlb", "Foot-pound", "ft·lbf", FOOT_POUND, { basis: "1 ft·lbf is 0.3048 m × 4.4482216152605 N" }),
			linear("eV", "Electronvolt", "eV", "1.602176634e-19", { basis: "1 eV is 1.602176634 × 10⁻¹⁹ J by definition" }),
		],
	},
	power: {
		title: "Power converter",
		from: "hp",
		to: "kW",
		value: "1",
		common: {
			any: ROUND_AMOUNTS,
			hp: ["0.5", "1", "2", "5", "10", "50", "100", "150", "200", "300"],
			PS: ["50", "75", "100", "120", "150", "200", "300"],
			kW: ["1", "2", "5", "10", "50", "75", "100", "150", "200"],
			W: ["25", "60", "100", "500", "746", "1000", "1500", "2000"],
			BTUh: ["5000", "8000", "9000", "12000", "18000", "24000"],
			TR: ["0.75", "1", "1.5", "2", "2.5", "3", "5"],
		},
		units: [
			linear("mW", "Milliwatt", "mW", "0.001"),
			linear("W", "Watt", "W", "1"),
			linear("kW", "Kilowatt", "kW", "1000"),
			linear("MW", "Megawatt", "MW", "1e6"),
			linear("GW", "Gigawatt", "GW", "1e9"),
			linear("hp", "Mechanical horsepower", "hp", mul(rat(550), FOOT_POUND), { basis: "1 hp is 550 ft·lbf/s, about 745.7 W" }),
			linear("PS", "Metric horsepower (PS)", "PS", mul(rat(75), GRAVITY), { basis: "1 PS is 75 kgf·m/s, 735.49875 W" }),
			linear("hpe", "Electric horsepower", "hp (electric)", "746", { basis: "1 electric hp is defined as 746 W" }),
			linear("hpb", "Boiler horsepower", "hp (boiler)", "9809.5", { basis: "1 boiler hp is 9,809.5 W, a rounded value from NIST", approximate: true }),
			linear("BTUh", "BTU per hour", "BTU/h", per(BTU_IT, 3600), { basis: "1 BTU/h is 1,055.05585262 J ÷ 3,600 s" }),
			linear("TR", "Ton of refrigeration", "TR", mul(rat(12000), per(BTU_IT, 3600)), { basis: "1 TR is 12,000 BTU/h" }),
			linear("kcalh", "Kilocalorie per hour", "kcal/h", per(rat(4184), 3600), { basis: "1 kcal/h is 4,184 J ÷ 3,600 s" }),
			linear("ftlbs", "Foot-pound per second", "ft·lbf/s", FOOT_POUND, { basis: "550 ft·lbf/s make 1 mechanical hp" }),
		],
	},
	reactivePower: {
		title: "Reactive power converter",
		from: "kvar",
		to: "var",
		value: "1",
		units: [
			linear("var", "Var", "var", "1"),
			linear("kvar", "Kilovar", "kvar", "1000"),
			linear("Mvar", "Megavar", "Mvar", "1e6"),
		],
	},
	apparentPower: {
		title: "Apparent power converter",
		from: "kVA",
		to: "VA",
		value: "1",
		units: [
			linear("mVA", "Millivolt-ampere", "mVA", "0.001"),
			linear("VA", "Volt-ampere", "VA", "1"),
			linear("kVA", "Kilovolt-ampere", "kVA", "1000"),
			linear("MVA", "Megavolt-ampere", "MVA", "1e6"),
		],
	},
	frequency: {
		title: "Frequency converter",
		from: "Hz",
		to: "rpm",
		value: "60",
		units: [
			linear("Hz", "Hertz", "Hz", "1", { basis: "1 Hz is one cycle per second" }),
			linear("kHz", "Kilohertz", "kHz", "1000"),
			linear("MHz", "Megahertz", "MHz", "1e6"),
			linear("GHz", "Gigahertz", "GHz", "1e9"),
			linear("rpm", "Per minute (RPM, BPM)", "rpm", rat(1, 60), { basis: "1 rpm is 1/60 Hz" }),
			linear("rads", "Radian per second", "rad/s", div(rat(1), mul(rat(2), PI)), {
				basis: "1 Hz is 2π rad/s of angular frequency",
				approximate: true,
			}),
			inverse("s", "Period in seconds", "s", "1", { basis: "period = 1 ÷ frequency" }),
			inverse("ms", "Period in milliseconds", "ms", "1000", { basis: "period = 1 ÷ frequency" }),
			inverse("us", "Period in microseconds", "µs", "1e6", { basis: "period = 1 ÷ frequency" }),
			inverse("ns", "Period in nanoseconds", "ns", "1e9", { basis: "period = 1 ÷ frequency" }),
		],
	},
	digital: {
		title: "Digital storage converter",
		from: "GB",
		to: "MB",
		value: "1",
		units: [
			linear("b", "Bit", "bit", rat(1, 8)),
			linear("kbit", "Kilobit", "kbit", "125"),
			linear("Mbit", "Megabit", "Mbit", "125000"),
			linear("Gbit", "Gigabit", "Gbit", "125000000"),
			linear("B", "Byte", "B", "1", { basis: "1 B is 8 bits" }),
			linear("kB", "Kilobyte (1000)", "kB", "1e3"),
			linear("MB", "Megabyte (1000²)", "MB", "1e6"),
			linear("GB", "Gigabyte (1000³)", "GB", "1e9"),
			linear("TB", "Terabyte (1000⁴)", "TB", "1e12"),
			linear("KiB", "Kibibyte (1024)", "KiB", rat(1024)),
			linear("MiB", "Mebibyte (1024²)", "MiB", rat(1024n ** 2n)),
			linear("GiB", "Gibibyte (1024³)", "GiB", rat(1024n ** 3n)),
			linear("TiB", "Tebibyte (1024⁴)", "TiB", rat(1024n ** 4n)),
		],
	},
	torque: {
		title: "Torque converter",
		from: "Nm",
		to: "lbfft",
		value: "100",
		common: {
			any: ROUND_AMOUNTS,
			Nm: ["5", "10", "25", "40", "80", "100", "120", "150", "200"],
			lbfft: ["5", "10", "25", "50", "80", "100", "150", "200"],
			lbfin: ["10", "25", "50", "80", "100", "120", "200", "250"],
			kgfcm: ["1", "2", "5", "10", "15", "20", "25"],
		},
		units: [
			linear("Ncm", "Newton centimeter", "N·cm", "0.01"),
			linear("Nm", "Newton meter", "N·m", "1"),
			linear("kNm", "Kilonewton meter", "kN·m", "1000"),
			linear("lbfft", "Pound-foot", "lbf·ft", FOOT_POUND, { basis: "1 lbf·ft is 0.3048 m × 4.4482216152605 N" }),
			linear("lbfin", "Pound-inch", "lbf·in", per(FOOT_POUND, 12), { basis: "1 lbf·ft is 12 lbf·in" }),
			linear("kgfm", "Kilogram-force meter", "kgf·m", GRAVITY, { basis: "1 kgf·m is 9.80665 N·m" }),
			linear("kgfcm", "Kilogram-force centimeter", "kgf·cm", per(GRAVITY, 100)),
			linear("ozfin", "Ounce-inch", "ozf·in", per(mul(POUND_FORCE, INCH), 16), { basis: "16 ozf·in make 1 lbf·in" }),
		],
	},
	current: {
		title: "Electric current converter",
		from: "mA",
		to: "A",
		value: "500",
		units: [
			linear("nA", "Nanoampere", "nA", "1e-9"),
			linear("uA", "Microampere", "µA", "1e-6"),
			linear("mA", "Milliampere", "mA", "0.001"),
			linear("A", "Ampere", "A", "1"),
			linear("kA", "Kiloampere", "kA", "1000"),
		],
	},
	voltage: {
		title: "Voltage converter",
		from: "mV",
		to: "V",
		value: "500",
		common: {
			any: ROUND_AMOUNTS,
			mV: ["1", "10", "50", "100", "500", "1000", "1500", "3300", "5000"],
			V: ["0.7", "1.5", "3.3", "5", "12", "24", "120", "230"],
			kV: ["0.4", "1", "11", "33", "66", "132", "400"],
		},
		units: [
			linear("uV", "Microvolt", "µV", "1e-6"),
			linear("mV", "Millivolt", "mV", "0.001"),
			linear("V", "Volt", "V", "1"),
			linear("kV", "Kilovolt", "kV", "1000"),
			linear("MV", "Megavolt", "MV", "1e6"),
		],
	},
	charge: {
		title: "Electric charge converter",
		from: "mAh",
		to: "C",
		value: "1000",
		units: [
			linear("uC", "Microcoulomb", "µC", "1e-6"),
			linear("mC", "Millicoulomb", "mC", "0.001"),
			linear("C", "Coulomb", "C", "1", { basis: "1 C is 1 A flowing for 1 s" }),
			linear("mAh", "Milliampere-hour", "mAh", "3.6", { basis: "1 mAh is 0.001 A × 3,600 s, 3.6 C" }),
			linear("Ah", "Ampere-hour", "Ah", "3600", { basis: "1 Ah is 3,600 C" }),
			linear("e", "Elementary charge", "e", "1.602176634e-19", { basis: "1 e is 1.602176634 × 10⁻¹⁹ C by definition" }),
		],
	},
	illuminance: {
		title: "Illuminance converter",
		from: "fc",
		to: "lux",
		value: "1",
		units: [
			linear("lux", "Lux", "lx", "1", { basis: "1 lx is 1 lumen per square meter" }),
			linear("klx", "Kilolux", "klx", "1000"),
			linear("fc", "Foot-candle", "fc", div(rat(1), square(FOOT)), { basis: "1 fc is 1 lumen per square foot, about 10.7639 lx" }),
			linear("ph", "Phot", "ph", "10000", { basis: "1 ph is 1 lumen per square centimeter" }),
		],
	},
	flowVolume: {
		title: "Flow rate converter",
		from: "gpm",
		to: "Lmin",
		value: "10",
		common: {
			any: ROUND_AMOUNTS,
			gpm: ["1", "1.5", "2", "2.5", "5", "10", "20", "50", "100"],
			Lmin: ["1", "5", "6", "9.5", "10", "20", "50", "100"],
			cfm: ["50", "80", "100", "150", "200", "350", "400", "1000"],
		},
		units: [
			linear("mLmin", "Milliliter per minute", "mL/min", rat(1, 60000000)),
			linear("Ls", "Liter per second", "L/s", "0.001"),
			linear("Lmin", "Liter per minute", "L/min", rat(1, 60000)),
			linear("Lh", "Liter per hour", "L/h", rat(1, 3600000)),
			linear("m3s", "Cubic meter per second (cumec)", "m³/s", "1"),
			linear("m3h", "Cubic meter per hour", "m³/h", rat(1, 3600)),
			linear("MLD", "Million liters per day", "MLD", rat(1000, 86400), { basis: "1 MLD is 1,000 m³ in 24 h" }),
			linear("gpm", "US gallon per minute", "gpm", per(US_GALLON, 60), { basis: "1 US gal is 3.785411784 L" }),
			linear("gph", "US gallon per hour", "gph", per(US_GALLON, 3600), { basis: "60 gph make 1 gpm" }),
			linear("MGD", "Million US gallons per day", "MGD", per(mul(rat(1000000), US_GALLON), 86400), { basis: "1 MGD is 1,000,000 US gal in 24 h" }),
			linear("gpm_uk", "Imperial gallon per minute", "UK gpm", per(UK_GALLON, 60), { basis: "1 UK gal is 4.54609 L" }),
			linear("cfm", "Cubic foot per minute", "CFM", per(CUBIC_FOOT, 60), { basis: "1 ft³ is 28.316846592 L" }),
			linear("cfs", "Cubic foot per second (cusec)", "ft³/s", CUBIC_FOOT, { basis: "1 cusec is 1 ft³ per second, 28.316846592 L/s" }),
		],
	},
	pace: {
		title: "Running pace converter",
		from: "mpkm",
		to: "mpmi",
		value: "5:30",
		// Base unit: seconds per meter.
		units: [
			linear("mpkm", "Minutes per kilometer", "/km", rat(60, 1000), { style: "clock" }),
			linear("mpmi", "Minutes per mile", "/mi", div(rat(60), MILE), { style: "clock", basis: "1 mi is 1.609344 km" }),
			linear("mp400", "Minutes per 400 m lap", "/400 m", rat(60, 400), { style: "clock" }),
			inverse("kmh", "Kilometers per hour", "km/h", "3.6", { basis: "km/h = 60 ÷ minutes per km" }),
			inverse("mph", "Miles per hour", "mph", div(rat(3600), MILE), { basis: "mph = 60 ÷ minutes per mile" }),
			linear("spm", "Seconds per meter", "s/m", "1"),
		],
	},
	fuelEconomy: {
		title: "Fuel economy converter",
		from: "mpg_us",
		to: "l100",
		value: "30",
		// Base unit: kilometers per liter.
		units: [
			linear("kml", "Kilometers per liter", "km/L", "1"),
			inverse("l100", "Liters per 100 km", "L/100 km", "100", { basis: "L/100 km = 100 ÷ km per liter" }),
			linear("mpg_us", "Miles per US gallon", "mpg (US)", div(dec("1.609344"), mul(rat(1000), US_GALLON)), { basis: "1 US gal is 3.785411784 L" }),
			linear("mpg_uk", "Miles per imperial gallon", "mpg (UK)", div(dec("1.609344"), mul(rat(1000), UK_GALLON)), { basis: "1 UK gal is 4.54609 L" }),
			linear("mil", "Miles per liter", "mi/L", "1.609344"),
		],
	},
	dimensionless: {
		title: "Parts-per converter",
		from: "ppm",
		to: "pct",
		value: "500",
		units: [
			linear("ratio", "Ratio (part of 1)", "of 1", "1"),
			linear("pct", "Percent", "%", "0.01"),
			linear("permille", "Per mille", "‰", "0.001"),
			linear("ppm", "Parts per million", "ppm", "1e-6"),
			linear("ppb", "Parts per billion", "ppb", "1e-9", { basis: "a billion is 10⁹" }),
			linear("ppt", "Parts per trillion", "ppt", "1e-12", { basis: "a trillion is 10¹²" }),
			linear("mgl", "mg per liter of dilute water solution", "mg/L", "1e-6", {
				basis: "1 mg/L counts as 1 ppm by mass only when a liter weighs 1 kg, as in dilute water solutions",
				approximate: true,
			}),
		],
	},
	typography: {
		title: "CSS length converter",
		from: "px",
		to: "rem16",
		value: "24",
		units: [
			linear("px", "CSS pixel", "px", "1", { basis: "1 in is 96 CSS px" }),
			linear("pt", "Point", "pt", rat(96, 72), { basis: "1 pt is 1/72 in" }),
			linear("rem16", "rem at a 16 px root", "rem", "16"),
			linear("em16", "em at a 16 px parent", "em", "16"),
		],
	},
};
