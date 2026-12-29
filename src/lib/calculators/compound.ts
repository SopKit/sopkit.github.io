// Compound interest on a starting amount with regular additions. The additions do
// not have to follow the compounding schedule: money grows at the yearly factor
// (1 + r/n)^n, applied to the exact time each addition has been invested. When both
// schedules match this is the textbook formula.

export type AdditionTiming = "end" | "start";

export interface CompoundInput {
	principal: number;
	annualPercent: number;
	years: number;
	/** Times a year interest is added. */
	compoundsPerYear: number;
	addition: number;
	additionsPerYear: number;
	timing: AdditionTiming;
}

export interface CompoundYear {
	years: number;
	paidIn: number;
	interest: number;
	value: number;
}

export interface CompoundResult extends CompoundYear {
	/** Yearly growth in percent once compounding is counted (APY). */
	effectivePercent: number;
	rows: CompoundYear[];
}

export function compound(input: CompoundInput): CompoundResult {
	const { principal, annualPercent, years, compoundsPerYear, addition, additionsPerYear, timing } = input;
	const yearly = (1 + annualPercent / 100 / compoundsPerYear) ** compoundsPerYear;
	const at = (t: number): CompoundYear => {
		let value = principal * yearly ** t;
		const count = addition > 0 ? Math.floor(t * additionsPerYear + 1e-9) : 0;
		for (let k = 1; k <= count; k++) value += addition * yearly ** (t - (timing === "end" ? k : k - 1) / additionsPerYear);
		const paidIn = principal + addition * count;
		return { years: t, paidIn, interest: value - paidIn, value };
	};
	const rows: CompoundYear[] = [];
	for (let t = Math.min(1, years); ; t = Math.min(t + 1, years)) {
		rows.push(at(t));
		if (t >= years) break;
	}
	return { ...at(years), effectivePercent: (yearly - 1) * 100, rows };
}
