import { describe, expect, it } from "bun:test";
import { convertAll, formatClock, parseClock, parseDms, parseFeetInches, unitRate } from "@/lib/units/convert";
import { formatNumber, parseNumber } from "@/lib/units/number-text";
import { dec, rat, toNumber } from "@/lib/units/rational";
import { UNIT_PRESETS, type UnitPreset } from "@/lib/units/unit-presets";

/**
 * Value of one unit in the SI unit named, as printed in NIST Special
 * Publication 811 (2008), Appendix B.8 and B.9. NIST rounds inexact factors to
 * seven digits, so those are compared at seven digits. `exact` marks factors
 * NIST prints in bold (exact) or that follow from an SI prefix.
 */
const NIST: Partial<Record<UnitPreset, Record<string, [factor: string, exact?: "exact"]>>> = {
	length: {
		nm: ["1e-9", "exact"],
		um: ["1e-6", "exact"],
		mm: ["1e-3", "exact"],
		cm: ["1e-2", "exact"],
		m: ["1", "exact"],
		km: ["1e3", "exact"],
		in: ["2.54e-2", "exact"],
		ft: ["3.048e-1", "exact"],
		yd: ["9.144e-1", "exact"],
		mi: ["1.609344e3", "exact"],
		nmi: ["1.852e3", "exact"],
	},
	mass: {
		mg: ["1e-6", "exact"],
		g: ["1e-3", "exact"],
		kg: ["1", "exact"],
		t: ["1e3", "exact"],
		oz: ["2.834952e-2"],
		lb: ["4.535924e-1"],
		// Not in SP 811. UK Weights and Measures Act: 1 stone = 14 pounds.
		st: ["6.35029318", "exact"],
		ton_us: ["9.071847e2"],
		ug: ["1e-9", "exact"],
		q: ["100", "exact"],
		ton_uk: ["1.016047e3"],
		ozt: ["3.110348e-2"],
		ct: ["2.0e-4", "exact"],
	},
	area: {
		mm2: ["1e-6", "exact"],
		cm2: ["1e-4", "exact"],
		m2: ["1", "exact"],
		ha: ["1e4", "exact"],
		km2: ["1e6", "exact"],
		in2: ["6.4516e-4", "exact"],
		ft2: ["9.290304e-2", "exact"],
		yd2: ["8.361274e-1"],
		// SP 811 prints 4.046873e3 for the acre on the US survey foot, which was
		// retired at the end of 2022. 43,560 international square feet:
		ac: ["4046.8564224", "exact"],
		mi2: ["2.589988e6"],
		// Indian units are fractions of the acre above, or square feet x 0.09290304.
		// Department of Land Resources, Glossary of revenue terms: cent (Kerala) and
		// decimal 1/100 acre, guntha (Gujarat) 1/40 acre, 8 kanals to the acre
		// (Haryana), 14,400 sq ft to the bigha (Assam). CAG Revenue Audit Manual,
		// Rajasthan allotment rules: 1 bigha is 5/8 of an acre.
		cent: ["40.468564224", "exact"],
		guntha: ["101.17141056", "exact"],
		kanal: ["505.8570528", "exact"],
		bigha_as: ["1337.803776", "exact"],
		bigha_rj: ["2529.285264", "exact"],
	},
	volume: {
		ml: ["1e-6", "exact"],
		l: ["1e-3", "exact"],
		m3: ["1", "exact"],
		tsp_us: ["4.928922e-6"],
		tbsp_us: ["1.478676e-5"],
		floz_us: ["2.957353e-5"],
		cup_us: ["2.365882e-4"],
		pt_us: ["4.731765e-4"],
		qt_us: ["9.463529e-4"],
		gal_us: ["3.785412e-3"],
		pt_uk: ["5.6826125e-4", "exact"],
		gal_uk: ["4.54609e-3", "exact"],
		in3: ["1.638706e-5"],
		ft3: ["2.831685e-2"],
		cm3: ["1e-6", "exact"],
		cup_m: ["2.5e-4", "exact"],
		floz_uk: ["2.841306e-5"],
		yd3: ["7.645549e-1"],
		bbl: ["1.589873e-1"],
	},
	speed: {
		mps: ["1", "exact"],
		kmh: ["2.777778e-1"],
		mph: ["4.4704e-1", "exact"],
		kn: ["5.144444e-1"],
		fts: ["3.048e-1", "exact"],
		fpm: ["5.08e-3", "exact"],
	},
	time: {
		ns: ["1e-9", "exact"],
		us: ["1e-6", "exact"],
		ms: ["1e-3", "exact"],
		s: ["1", "exact"],
		min: ["60", "exact"],
		h: ["3600", "exact"],
		d: ["8.64e4", "exact"],
		wk: ["604800", "exact"],
		yr: ["3.1536e7", "exact"],
		fn: ["1209600", "exact"],
		// 146,097 days in 400 Gregorian years.
		mo: ["2629746", "exact"],
		yr_avg: ["31556952", "exact"],
		dec: ["315569520", "exact"],
		cen: ["3155695200", "exact"],
	},
	pressure: {
		Pa: ["1", "exact"],
		hPa: ["100", "exact"],
		kPa: ["1e3", "exact"],
		MPa: ["1e6", "exact"],
		bar: ["1e5", "exact"],
		psi: ["6.894757e3"],
		atm: ["1.01325e5", "exact"],
		mmHg: ["1.333224e2"],
		torr: ["1.333224e2"],
		inHg: ["3.386389e3"],
		kgfcm2: ["9.80665e4", "exact"],
	},
	energy: {
		J: ["1", "exact"],
		kJ: ["1e3", "exact"],
		MJ: ["1e6", "exact"],
		cal: ["4.184", "exact"],
		kcal: ["4184", "exact"],
		Wh: ["3.6e3", "exact"],
		kWh: ["3.6e6", "exact"],
		BTU: ["1.055056e3"],
		therm: ["1.054804e8", "exact"],
		ftlb: ["1.355818"],
		eV: ["1.602177e-19"],
	},
	power: {
		mW: ["1e-3", "exact"],
		W: ["1", "exact"],
		kW: ["1e3", "exact"],
		MW: ["1e6", "exact"],
		hp: ["7.456999e2"],
		PS: ["7.354988e2"],
		BTUh: ["2.930711e-1"],
		GW: ["1e9", "exact"],
		hpe: ["7.46e2", "exact"],
		hpb: ["9.80950e3", "exact"],
		TR: ["3.516853e3"],
		// NIST prints 69.73333 W for 1 kcal per minute; an hour is 60 of those.
		kcalh: ["1.162222"],
		ftlbs: ["1.355818"],
	},
	torque: {
		Nm: ["1", "exact"],
		lbfft: ["1.355818"],
		lbfin: ["1.129848e-1"],
		kgfm: ["9.80665", "exact"],
		kgfcm: ["9.80665e-2", "exact"],
		Ncm: ["1e-2", "exact"],
		kNm: ["1e3", "exact"],
		ozfin: ["7.061552e-3"],
	},
	flowVolume: {
		Ls: ["1e-3", "exact"],
		Lmin: ["1.666667e-5"],
		m3s: ["1", "exact"],
		m3h: ["2.777778e-4"],
		gpm: ["6.309020e-5"],
		cfm: ["4.719474e-4"],
		mLmin: ["1.666667e-8"],
		Lh: ["2.777778e-7"],
		MLD: ["1.157407e-2"],
		gph: ["1.051503e-6"],
		// NIST: 1 gal/d is 4.381264e-8 m3/s.
		MGD: ["4.381264e-2"],
		gpm_uk: ["7.576817e-5"],
		cfs: ["2.831685e-2"],
	},
	current: { nA: ["1e-9", "exact"], uA: ["1e-6", "exact"], mA: ["1e-3", "exact"], A: ["1", "exact"], kA: ["1e3", "exact"] },
	voltage: { uV: ["1e-6", "exact"], mV: ["1e-3", "exact"], V: ["1", "exact"], kV: ["1e3", "exact"], MV: ["1e6", "exact"] },
	charge: {
		uC: ["1e-6", "exact"],
		mC: ["1e-3", "exact"],
		C: ["1", "exact"],
		mAh: ["3.6", "exact"],
		Ah: ["3.6e3", "exact"],
		// SI Brochure, 9th edition: exact since 2019.
		e: ["1.602176634e-19", "exact"],
	},
	illuminance: { lux: ["1", "exact"], klx: ["1e3", "exact"], fc: ["1.076391e1"], ph: ["1e4", "exact"] },
	reactivePower: { var: ["1", "exact"], kvar: ["1e3", "exact"], Mvar: ["1e6", "exact"] },
	apparentPower: { mVA: ["1e-3", "exact"], VA: ["1", "exact"], kVA: ["1e3", "exact"], MVA: ["1e6", "exact"] },
	dimensionless: {
		ratio: ["1", "exact"],
		pct: ["1e-2", "exact"],
		permille: ["1e-3", "exact"],
		ppm: ["1e-6", "exact"],
		ppb: ["1e-9", "exact"],
		ppt: ["1e-12", "exact"],
		mgl: ["1e-6", "exact"],
	},
	// Bytes; IEC 80000-13 prefixes.
	digital: {
		b: ["0.125", "exact"],
		kbit: ["125", "exact"],
		Mbit: ["125000", "exact"],
		Gbit: ["125000000", "exact"],
		B: ["1", "exact"],
		kB: ["1e3", "exact"],
		MB: ["1e6", "exact"],
		GB: ["1e9", "exact"],
		TB: ["1e12", "exact"],
		KiB: ["1024", "exact"],
		MiB: ["1048576", "exact"],
		GiB: ["1073741824", "exact"],
		TiB: ["1099511627776", "exact"],
	},
	// Degrees. NIST: 1 gon = 0.9 degree exactly.
	angle: {
		deg: ["1", "exact"],
		rad: ["57.29578"],
		pirad: ["180", "exact"],
		grad: ["0.9", "exact"],
		turn: ["360", "exact"],
		arcmin: ["1.666667e-2"],
		arcsec: ["2.777778e-4"],
	},
	// CSS Values and Units: 1in = 96px = 72pt.
	typography: { px: ["1", "exact"], pt: ["1.333333"], rem16: ["16", "exact"], em16: ["16", "exact"] },
};

/** Presets whose units are not simple multiples of each other are tested case by case. */
const NOT_LINEAR: UnitPreset[] = ["temperature", "pace", "frequency", "fuelEconomy"];

const unit = (preset: UnitPreset, id: string) => {
	const found = UNIT_PRESETS[preset].units.find((u) => u.id === id);
	if (!found) throw new Error(`${preset} has no ${id}`);
	return found;
};

const textOf = (preset: UnitPreset, from: string, value: string, to: string) => {
	const result = convertAll(preset, from, value);
	if (result.ok === false) throw new Error(result.error);
	return result.rows.find((row) => row.unit.id === to)?.result?.text ?? null;
};

const errorOf = (preset: UnitPreset, from: string, value: string) => {
	const result = convertAll(preset, from, value);
	return result.ok === false ? result.error : null;
};

describe("unit factors against NIST SP 811", () => {
	it("covers every unit of every preset", () => {
		for (const preset of Object.keys(UNIT_PRESETS) as UnitPreset[]) {
			if (NOT_LINEAR.includes(preset)) continue;
			expect(Object.keys(NIST[preset] ?? {}).sort()).toEqual(UNIT_PRESETS[preset].units.map((u) => u.id).sort());
		}
	});

	for (const [preset, factors] of Object.entries(NIST) as [UnitPreset, Record<string, [string, "exact"?]>][]) {
		it(preset, () => {
			for (const [id, [published, exact]] of Object.entries(factors)) {
				const ours = unit(preset, id).toBase(rat(1));
				if (exact) expect({ id, value: ours }).toEqual({ id, value: dec(published) });
				// Half a unit in the seventh digit, the most that rounding can hide.
				else expect({ id, off: Math.abs(toNumber(ours) / Number(published) - 1) < 5.001e-7 }).toEqual({ id, off: true });
			}
		});
	}

	it("round-trips every unit exactly", () => {
		for (const def of Object.values(UNIT_PRESETS)) {
			for (const u of def.units) {
				const value = rat(1234567, 1000);
				expect(u.fromBase(u.toBase(value))).toEqual(value);
			}
		}
	});

	it("opens every preset on a valid example with units that exist", () => {
		for (const [preset, def] of Object.entries(UNIT_PRESETS)) {
			const ids = def.units.map((u) => u.id);
			expect(new Set(ids).size).toBe(ids.length);
			expect(ids).toContain(def.from);
			expect(ids).toContain(def.to);
			expect(convertAll(preset as UnitPreset, def.from, def.value).ok).toBe(true);
		}
	});
});

describe("temperature", () => {
	it("hits the fixed points", () => {
		expect(textOf("temperature", "C", "0", "F")).toBe("32");
		expect(textOf("temperature", "C", "0", "K")).toBe("273.15");
		expect(textOf("temperature", "C", "100", "F")).toBe("212");
		expect(textOf("temperature", "C", "-40", "F")).toBe("−40");
		expect(textOf("temperature", "F", "98.6", "C")).toBe("37");
		expect(textOf("temperature", "K", "0", "F")).toBe("−459.67");
		expect(textOf("temperature", "C", "0.1", "K")).toBe("273.25");
	});

	it("refuses anything below absolute zero", () => {
		expect(errorOf("temperature", "K", "-1")).toContain("absolute zero");
		expect(errorOf("temperature", "F", "-459.68")).toContain("absolute zero");
		expect(errorOf("temperature", "F", "-459.67")).toBeNull();
	});
});

describe("frequency", () => {
	it("converts to rpm, angular frequency and period", () => {
		expect(textOf("frequency", "Hz", "50", "rpm")).toBe("3,000");
		expect(textOf("frequency", "Hz", "50", "ms")).toBe("20");
		expect(textOf("frequency", "ms", "4", "Hz")).toBe("250");
		expect(textOf("frequency", "GHz", "2.4", "MHz")).toBe("2,400");
		// 1 / (2 pi), and NIST: 1 r/min = 0.1047198 rad/s.
		expect(textOf("frequency", "rpm", "1", "rads")).toBe("0.1047198");
	});

	it("has no period for 0 Hz", () => {
		expect(textOf("frequency", "Hz", "0", "ms")).toBeNull();
		expect(errorOf("frequency", "ms", "0")).toContain("other than 0");
	});
});

describe("pace", () => {
	it("reads and writes minutes:seconds", () => {
		// 5:30 per km = 330 s x 1.609344 = 531.08 s per mile.
		expect(textOf("pace", "mpkm", "5:30", "mpmi")).toBe("8:51.1");
		expect(textOf("pace", "mpkm", "5:00", "kmh")).toBe("12");
		expect(textOf("pace", "mpmi", "8:00", "mph")).toBe("7.5");
		expect(textOf("pace", "kmh", "10", "mpkm")).toBe("6:00");
		expect(textOf("pace", "mpkm", "4:10", "mp400")).toBe("1:40");
	});

	it("explains decimal minutes instead of misreading them", () => {
		const result = convertAll("pace", "mpkm", "5.5");
		expect(result.ok && result.note).toContain("5:30");
	});

	it("rounds up to the next minute cleanly", () => {
		expect(formatClock(rat(5999, 1000)).text).toBe("5:59.9");
		expect(formatClock(rat(59999, 10000)).text).toBe("6:00");
		expect(formatClock(rat(65)).text).toBe("1:05:00");
	});

	it("refuses badly typed times and a pace of zero", () => {
		expect(parseClock("5:3").ok).toBe(false);
		expect(parseClock("5:75").ok).toBe(false);
		expect(parseClock("1:75:00").ok).toBe(false);
		expect(errorOf("pace", "mpkm", "0:00")).toContain("above zero");
		expect(errorOf("pace", "kmh", "0")).toContain("above zero");
	});
});

describe("feet and inches, degrees and minutes", () => {
	it("reads heights in the usual spellings", () => {
		for (const text of ["5'11\"", "5' 11", "5 ft 11 in", "5\u2032 11\u2033", "5ft11"]) expect(parseFeetInches(text)).toEqual(rat(71));
		expect(parseFeetInches("5'11 1/2\"")).toEqual(rat(143, 2));
		expect(parseFeetInches("6 feet")).toEqual(rat(72));
		expect(parseFeetInches("180")).toBeNull();
		expect(textOf("length", "ft", "5'11\"", "cm")).toBe("180.34");
		expect(errorOf("length", "cm", "5'11\"")).toContain("Set From to Foot");
	});

	it("shows a height as feet and inches without ever printing 12 in", () => {
		const compound = (from: string, value: string) => {
			const result = convertAll("length", from, value);
			return result.ok ? result.compound?.text : null;
		};
		expect(compound("cm", "180")).toBe("5 ft 10.87 in");
		expect(compound("in", "71.999")).toBeUndefined();
		expect(compound("ft", "6")).toBeUndefined();
	});

	it("reads and writes degrees, minutes and seconds", () => {
		// 30 + 15/60 + 50/3600
		expect(parseDms("30°15'50\"")).toEqual(rat(108950, 3600));
		expect(parseDms("-0°30'")).toEqual(rat(-1, 2));
		expect(parseDms("30°75'")).toBeNull();
		const result = convertAll("angle", "rad", "1");
		expect(result.ok && result.compound?.text).toBe("57° 17′ 44.81″");
	});
});

describe("numbers in", () => {
	const value = (text: string) => {
		const parsed = parseNumber(text);
		return parsed.ok ? toNumber(parsed.value) : null;
	};

	it("accepts the ways people type numbers", () => {
		expect(value("1,234,567.5")).toBe(1234567.5);
		expect(value("12,34,567")).toBe(1234567);
		expect(value("5 1/2")).toBe(5.5);
		expect(value("-3/8")).toBe(-0.375);
		expect(value("\u221240")).toBe(-40);
		expect(value(" 1.2e6 ")).toBe(1200000);
	});

	it("treats a lone comma as a decimal sign and says so", () => {
		const parsed = parseNumber("1,5");
		expect(parsed.ok && parsed.note).toContain("1.5");
		expect(value("1,5")).toBe(1.5);
	});

	it("refuses what the old parser silently cut short", () => {
		// Number.parseFloat reads these as 12, 5 and 1.
		for (const bad of ["12abc", "5:30", "1/0", "1.2.3", "", "e5", "1e999999"]) expect(value(bad)).toBeNull();
	});
});

describe("numbers out", () => {
	const show = (text: string) => formatNumber(dec(text));

	it("never shows floating-point noise", () => {
		expect(textOf("length", "cm", "30", "m")).toBe("0.3");
		expect(textOf("mass", "g", "0.3", "mg")).toBe("300");
		expect(textOf("temperature", "C", "0.3", "F")).toBe("32.54");
	});

	it("keeps every whole-number digit and marks rounding", () => {
		expect(textOf("length", "km", "1234.567891", "mm")).toBe("1,234,567,891");
		expect(textOf("length", "mi", "10", "m")).toBe("16,093.44");
		expect(formatNumber(rat(1, 3))).toEqual({ text: "0.3333333", plain: "0.3333333", exact: false });
	});

	it("switches to a power of ten only outside 0.000001 to 1,000,000,000,000,000", () => {
		expect(show("0.000001").text).toBe("0.000001");
		expect(show("0.0000001")).toEqual({ text: "1 × 10⁻⁷", plain: "1e-7", exact: true });
		expect(show("999999999999999").text).toBe("999,999,999,999,999");
		expect(show("1e15").text).toBe("1 × 10¹⁵");
	});

	it("rounds halves away from zero and pads fixed decimals", () => {
		expect(formatNumber(dec("2.345"), { decimals: 2 }).plain).toBe("2.35");
		expect(formatNumber(dec("-2.345"), { decimals: 2 }).plain).toBe("-2.35");
		expect(formatNumber(rat(5), { decimals: 2 }).plain).toBe("5.00");
		// 0.00 would claim there is nothing there.
		expect(formatNumber(dec("0.00123"), { decimals: 2 }).plain).toBe("0.00123");
	});

	it("names the rate between two units, except where there is none", () => {
		expect(unitRate(unit("length", "in"), unit("length", "cm"))).toEqual({ text: "2.54", plain: "2.54", exact: true });
		expect(unitRate(unit("temperature", "C"), unit("temperature", "F"))).toBeNull();
		expect(unitRate(unit("frequency", "Hz"), unit("frequency", "ms"))).toBeNull();
	});
});
