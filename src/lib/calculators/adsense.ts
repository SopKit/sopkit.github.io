// AdSense income from page views. Google defines page RPM as estimated earnings / page views x 1000.

export interface ClickModel {
	adsPerPage: number;
	/** Share of ad requests that show an ad, in percent. */
	fillPercent: number;
	ctrPercent: number;
	/** What reaches the publisher per click. */
	cpc: number;
}

/** Page RPM that a click model stands for. */
export function pageRpm({ adsPerPage, fillPercent, ctrPercent, cpc }: ClickModel): number {
	return adsPerPage * (fillPercent / 100) * (ctrPercent / 100) * cpc * 1000;
}

export interface AdIncome {
	month: number;
	year: number;
	day: number;
}

export function adIncome(viewsPerMonth: number, rpm: number): AdIncome {
	const month = (viewsPerMonth * rpm) / 1000;
	return { month, year: month * 12, day: (month * 12) / 365 };
}

/** Monthly page views for a monthly income. Null when the RPM is zero. */
export function viewsForIncome(monthlyIncome: number, rpm: number): number | null {
	return rpm > 0 ? Math.ceil((monthlyIncome * 1000) / rpm - 1e-9) : null;
}
