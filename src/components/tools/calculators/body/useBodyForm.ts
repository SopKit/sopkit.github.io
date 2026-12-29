"use client";

import { useState } from "react";
import {
	LIMITS,
	checkRange,
	cmToFeetInches,
	feetInchesToCm,
	kgToLb,
	lbToKg,
	type Sex,
	type UnitSystem,
} from "@/lib/health/body-metrics";

const read = (text: string) => (text.trim() === "" ? Number.NaN : Number(text));
const tenth = (n: number) => String(Math.round(n * 10) / 10);

export interface BodyFormDefaults {
	sex?: Sex;
	age?: string;
	weight?: string;
	height?: string;
}

/** Sex, age, weight and height in either unit system, with one place for the sanity checks. */
export function useBodyForm(defaults: BodyFormDefaults = {}) {
	const [sex, setSex] = useState<Sex>(defaults.sex ?? "male");
	const [units, setUnitsState] = useState<UnitSystem>("metric");
	const [age, setAge] = useState(defaults.age ?? "25");
	const [weight, setWeight] = useState(defaults.weight ?? "70");
	const [height, setHeight] = useState(defaults.height ?? "175");
	const [feet, setFeet] = useState("5");
	const [inches, setInches] = useState("9");

	const kg = units === "metric" ? read(weight) : lbToKg(read(weight));
	const inchPart = inches.trim() === "" ? 0 : read(inches);
	const cm = units === "metric" ? read(height) : feetInchesToCm(read(feet), inchPart);
	const years = read(age);

	/** Converts what is on screen, so switching units never changes the person. */
	const setUnits = (next: UnitSystem) => {
		if (next === units) return;
		if (Number.isFinite(kg)) setWeight(tenth(next === "us" ? kgToLb(kg) : kg));
		if (Number.isFinite(cm)) {
			if (next === "us") {
				const parts = cmToFeetInches(cm);
				setFeet(String(parts.feet));
				setInches(tenth(parts.inches));
			} else setHeight(tenth(cm));
		}
		setUnitsState(next);
	};

	const metric = units === "metric";
	const errors = {
		age:
			Number.isFinite(years) && years > 0 && years < LIMITS.age.min
				? "This equation is for adults. For anyone under 18, ask a doctor or dietitian."
				: checkRange(years, LIMITS.age, "Enter an age in years.", "Enter an age from 18 to 100."),
		weight: checkRange(
			kg,
			LIMITS.weightKg,
			"Enter a weight.",
			metric ? "Enter a weight from 30 to 300 kg." : "Enter a weight from 66 to 661 lb.",
		),
		height:
			!metric && !(inchPart >= 0 && inchPart < 12)
				? "Inches must be from 0 to 11.9."
				: checkRange(cm, LIMITS.heightCm, "Enter a height.", metric ? "Enter a height from 120 to 230 cm." : "Enter a height from 4 ft to 7 ft 6 in."),
	};

	return {
		sex, setSex, units, setUnits, age, setAge, weight, setWeight, height, setHeight, feet, setFeet, inches, setInches,
		kg, cm, years, errors,
	};
}

export type BodyForm = ReturnType<typeof useBodyForm>;
