/**
 * In-hand salary from CTC for financial year 2026-27 (tax year 2026-27 under the
 * Income-tax Act, 2025).
 *
 * Sources: slabs, surcharge and cess - Memorandum to the Finance Bill, 2026
 * (section 202 rates and Part I-B of the First Schedule); rebate - section 156;
 * standard deduction and tax on employment - section 19; new-regime exclusions -
 * section 202(2); 1,50,000 limit - section 123; PF ceiling of 25,000 a month from
 * 17 September 2026 - S.O. 5109(E) and the EPFO FAQs on it.
 */

export const SALARY_FY = "2026-27";
export const PF_WAGE_CEILING = 25000;
export const PF_RATE = 0.12;
/** 15 days' wages for each year of service, on a 26-day month: 15 / 26 / 12. */
export const GRATUITY_RATE = 15 / 26 / 12;
export const MAX_PROFESSIONAL_TAX = 2500;
export const SECTION_123_LIMIT = 150000;

export type TaxRegime = "new" | "old";
export type AgeBand = "under-60" | "60-79" | "80-plus";
export type PfBasis = "full" | "ceiling" | "none";

type Slab = [upTo: number, rate: number];

const NEW_SLABS: Slab[] = [
	[400000, 0],
	[800000, 0.05],
	[1200000, 0.1],
	[1600000, 0.15],
	[2000000, 0.2],
	[2400000, 0.25],
	[Number.POSITIVE_INFINITY, 0.3],
];

const OLD_SLABS: Record<AgeBand, Slab[]> = {
	"under-60": [[250000, 0], [500000, 0.05], [1000000, 0.2], [Number.POSITIVE_INFINITY, 0.3]],
	"60-79": [[300000, 0], [500000, 0.05], [1000000, 0.2], [Number.POSITIVE_INFINITY, 0.3]],
	"80-plus": [[500000, 0], [1000000, 0.2], [Number.POSITIVE_INFINITY, 0.3]],
};

const SURCHARGE: Record<TaxRegime, [above: number, rate: number][]> = {
	new: [[5000000, 0.1], [10000000, 0.15], [20000000, 0.25]],
	old: [[5000000, 0.1], [10000000, 0.15], [20000000, 0.25], [50000000, 0.37]],
};

function slabTax(income: number, slabs: Slab[]): number {
	let tax = 0;
	let floor = 0;
	for (const [upTo, rate] of slabs) {
		if (income <= floor) break;
		tax += (Math.min(income, upTo) - floor) * rate;
		floor = upTo;
	}
	return tax;
}

export interface TaxBreakdown {
	taxableIncome: number;
	slabTax: number;
	rebate: number;
	surcharge: number;
	cess: number;
	total: number;
}

/** Income tax of a resident individual on income taxed at slab rates (no capital gains). */
export function incomeTax(taxableIncome: number, regime: TaxRegime, age: AgeBand = "under-60"): TaxBreakdown {
	const income = Math.max(0, taxableIncome);
	const slabs = regime === "new" ? NEW_SLABS : OLD_SLABS[age];
	const basic = slabTax(income, slabs);

	let rebate = 0;
	if (regime === "new") {
		if (income <= 1200000) rebate = Math.min(basic, 60000);
		// Just above 12 lakh the tax cannot be more than the income above 12 lakh.
		else rebate = Math.max(0, basic - (income - 1200000));
	} else if (income <= 500000) {
		rebate = Math.min(basic, 12500);
	}
	const afterRebate = basic - rebate;

	let surcharge = 0;
	const bands = SURCHARGE[regime];
	for (let i = bands.length - 1; i >= 0; i--) {
		const [above, rate] = bands[i];
		if (income <= above) continue;
		surcharge = afterRebate * rate;
		// Marginal relief: crossing the limit cannot cost more than the income above it.
		const atLimit = slabTax(above, slabs) * (1 + (i > 0 ? bands[i - 1][1] : 0));
		surcharge = Math.max(0, Math.min(surcharge, atLimit + (income - above) - afterRebate));
		break;
	}
	const cess = (afterRebate + surcharge) * 0.04;
	return { taxableIncome: income, slabTax: basic, rebate, surcharge, cess, total: afterRebate + surcharge + cess };
}

export interface SalaryInput {
	ctc: number;
	/** Yearly bonus or variable pay counted inside the CTC. */
	bonus: number;
	/** Basic pay plus DA as a percentage of the CTC without the bonus. */
	basicPercent: number;
	pfBasis: PfBasis;
	/** The employer's own PF share is part of the CTC. */
	ctcIncludesPf: boolean;
	ctcIncludesGratuity: boolean;
	professionalTax: number;
	age: AgeBand;
	/** Old regime only: 80C-type investments besides PF, shared limit 1,50,000. */
	investments: number;
	/** Old regime only: HRA exemption, health insurance, home-loan interest and others. */
	otherDeductions: number;
}

export interface RegimeResult {
	standardDeduction: number;
	otherDeductions: number;
	tax: TaxBreakdown;
	annualInHand: number;
	/** Take-home in a month without the bonus. */
	monthlyInHand: number;
	/** What is left of the bonus after the tax it adds. */
	bonusInHand: number;
}

export interface SalaryResult {
	basic: number;
	employerPf: number;
	gratuity: number;
	gross: number;
	employeePf: number;
	professionalTax: number;
	new: RegimeResult;
	old: RegimeResult;
	better: TaxRegime | "same";
	difference: number;
}

export function calculateSalary(input: SalaryInput): SalaryResult {
	const bonus = Math.min(Math.max(0, input.bonus), input.ctc);
	const fixed = input.ctc - bonus;
	const basic = (fixed * input.basicPercent) / 100;
	const pfWages = input.pfBasis === "none" ? 0 : input.pfBasis === "ceiling" ? Math.min(basic, PF_WAGE_CEILING * 12) : basic;
	const employeePf = pfWages * PF_RATE;
	const employerPf = input.ctcIncludesPf ? employeePf : 0;
	const gratuity = input.ctcIncludesGratuity ? basic * GRATUITY_RATE : 0;
	const gross = Math.max(0, input.ctc - employerPf - gratuity);
	const professionalTax = Math.min(Math.max(0, input.professionalTax), MAX_PROFESSIONAL_TAX);

	const forRegime = (regime: TaxRegime): RegimeResult => {
		const standardDeduction = Math.min(gross, regime === "new" ? 75000 : 50000);
		const otherDeductions =
			regime === "new"
				? 0
				: professionalTax + Math.min(SECTION_123_LIMIT, employeePf + Math.max(0, input.investments)) + Math.max(0, input.otherDeductions);
		const tax = incomeTax(gross - standardDeduction - otherDeductions, regime, input.age);
		const taxWithoutBonus = incomeTax(gross - bonus - standardDeduction - otherDeductions, regime, input.age);
		return {
			standardDeduction,
			otherDeductions,
			tax,
			annualInHand: gross - employeePf - professionalTax - tax.total,
			monthlyInHand: (gross - bonus - employeePf - professionalTax - taxWithoutBonus.total) / 12,
			bonusInHand: bonus - (tax.total - taxWithoutBonus.total),
		};
	};

	const newRegime = forRegime("new");
	const oldRegime = forRegime("old");
	const difference = oldRegime.tax.total - newRegime.tax.total;
	return {
		basic,
		employerPf,
		gratuity,
		gross,
		employeePf,
		professionalTax,
		new: newRegime,
		old: oldRegime,
		better: Math.abs(difference) < 1 ? "same" : difference > 0 ? "new" : "old",
		difference: Math.abs(difference),
	};
}
