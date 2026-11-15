// HRA exemption under the old tax regime (Section 10(13A) of the Income-tax
// Act 1961 for FY 2025-26; Rule 279 of the Income-tax Rules 2026 for FY
// 2026-27 onwards). The exempt amount is the least of three limits; the rest
// of the HRA received is taxable. The new regime allows no HRA exemption.

export type HraFinancialYear = "2025-26" | "2026-27";

export const ORIGINAL_METROS = ["Delhi", "Mumbai", "Kolkata", "Chennai"] as const;
export const ADDED_METROS_2026 = ["Bengaluru", "Hyderabad", "Pune", "Ahmedabad"] as const;

export type HraCity = (typeof ORIGINAL_METROS)[number] | (typeof ADDED_METROS_2026)[number] | "Other";

export const HRA_CITIES: HraCity[] = [...ORIGINAL_METROS, ...ADDED_METROS_2026, "Other"];

/** 50 when the city gets the higher limit in that financial year, else 40. */
export function hraSalaryPercent(city: HraCity, fy: HraFinancialYear): 50 | 40 {
	if ((ORIGINAL_METROS as readonly string[]).includes(city)) return 50;
	if (fy === "2026-27" && (ADDED_METROS_2026 as readonly string[]).includes(city)) return 50;
	return 40;
}

export interface HraInput {
	/** All amounts for the same period (a month or a year). */
	basic: number;
	/** Dearness allowance that forms part of retirement benefits. */
	da: number;
	/** Commission fixed as a percentage of turnover. */
	commission: number;
	hraReceived: number;
	rentPaid: number;
	city: HraCity;
	fy: HraFinancialYear;
}

export type HraLimitKey = "actual" | "rentMinusTenPercent" | "salaryPercent";

export interface HraResult {
	salary: number;
	salaryPercent: 50 | 40;
	limits: Record<HraLimitKey, number>;
	exempt: number;
	taxable: number;
	binding: HraLimitKey;
}

function clean(n: number): number {
	return Number.isFinite(n) && n > 0 ? n : 0;
}

export function calculateHraExemption(input: HraInput): HraResult {
	const salary = clean(input.basic) + clean(input.da) + clean(input.commission);
	const hra = clean(input.hraReceived);
	const rent = clean(input.rentPaid);
	const salaryPercent = hraSalaryPercent(input.city, input.fy);

	const limits: Record<HraLimitKey, number> = {
		actual: hra,
		rentMinusTenPercent: Math.max(0, rent - 0.1 * salary),
		salaryPercent: (salaryPercent / 100) * salary,
	};

	let binding: HraLimitKey = "actual";
	for (const key of ["rentMinusTenPercent", "salaryPercent"] as HraLimitKey[]) {
		if (limits[key] < limits[binding]) binding = key;
	}
	const exempt = limits[binding];
	return { salary, salaryPercent, limits, exempt, taxable: Math.max(0, hra - exempt), binding };
}
