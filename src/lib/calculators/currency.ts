export const RATES_URL = "https://api.frankfurter.dev/v2/rates?base=EUR";
export const RATES_HOST = "api.frankfurter.dev";

/** Currencies offered in the lists. All are national currencies the rate service publishes. */
export const CURRENCIES: [code: string, name: string][] = [
	["AED", "UAE dirham"],
	["ARS", "Argentine peso"],
	["AUD", "Australian dollar"],
	["BDT", "Bangladeshi taka"],
	["BHD", "Bahraini dinar"],
	["BRL", "Brazilian real"],
	["CAD", "Canadian dollar"],
	["CHF", "Swiss franc"],
	["CLP", "Chilean peso"],
	["CNY", "Chinese yuan"],
	["COP", "Colombian peso"],
	["CZK", "Czech koruna"],
	["DKK", "Danish krone"],
	["EGP", "Egyptian pound"],
	["EUR", "Euro"],
	["GBP", "British pound"],
	["GHS", "Ghanaian cedi"],
	["HKD", "Hong Kong dollar"],
	["HUF", "Hungarian forint"],
	["IDR", "Indonesian rupiah"],
	["ILS", "Israeli shekel"],
	["INR", "Indian rupee"],
	["ISK", "Icelandic krona"],
	["JPY", "Japanese yen"],
	["KES", "Kenyan shilling"],
	["KRW", "South Korean won"],
	["KWD", "Kuwaiti dinar"],
	["LKR", "Sri Lankan rupee"],
	["MAD", "Moroccan dirham"],
	["MXN", "Mexican peso"],
	["MYR", "Malaysian ringgit"],
	["NGN", "Nigerian naira"],
	["NOK", "Norwegian krone"],
	["NPR", "Nepalese rupee"],
	["NZD", "New Zealand dollar"],
	["OMR", "Omani rial"],
	["PEN", "Peruvian sol"],
	["PHP", "Philippine peso"],
	["PKR", "Pakistani rupee"],
	["PLN", "Polish zloty"],
	["QAR", "Qatari riyal"],
	["RON", "Romanian leu"],
	["SAR", "Saudi riyal"],
	["SEK", "Swedish krona"],
	["SGD", "Singapore dollar"],
	["THB", "Thai baht"],
	["TRY", "Turkish lira"],
	["TWD", "New Taiwan dollar"],
	["UAH", "Ukrainian hryvnia"],
	["USD", "US dollar"],
	["VND", "Vietnamese dong"],
	["ZAR", "South African rand"],
];

export interface RateTable {
	/** Units of each currency for 1 euro, with the day the rate belongs to. */
	perEuro: Record<string, { rate: number; date: string }>;
}

/** Turns the service's answer into a table, dropping anything that is not a usable rate. */
export function readRates(payload: unknown): RateTable {
	if (!Array.isArray(payload)) throw new Error("Unexpected answer from the rate service.");
	const perEuro: RateTable["perEuro"] = {};
	for (const row of payload as { quote?: unknown; rate?: unknown; date?: unknown }[]) {
		if (typeof row?.quote === "string" && typeof row.rate === "number" && row.rate > 0 && typeof row.date === "string") {
			perEuro[row.quote] = { rate: row.rate, date: row.date };
		}
	}
	if (Object.keys(perEuro).length < 10) throw new Error("Unexpected answer from the rate service.");
	return { perEuro };
}

/** Rate for one unit of `from` in `to`, through the euro. The date is the older of the two. */
export function crossRate(table: RateTable, from: string, to: string): { rate: number; date: string } | null {
	const eur = (code: string) => (code === "EUR" ? { rate: 1, date: "" } : table.perEuro[code]);
	const a = eur(from);
	const b = eur(to);
	if (!a || !b) return null;
	const dates = [a.date, b.date].filter(Boolean).sort();
	return { rate: from === to ? 1 : b.rate / a.rate, date: dates[0] ?? "" };
}

/** Five significant digits, as published reference rates carry, without exponent notation. */
export function rateText(rate: number): string {
	if (rate >= 10_000) return String(Math.round(rate));
	return String(Number(rate.toPrecision(5)).toLocaleString("en-US", { useGrouping: false, maximumFractionDigits: 10 }));
}

/** What is left after a markup or fee taken as a percent of the converted amount. */
export function convert(amount: number, rate: number, markupPercent = 0): number {
	return amount * rate * (1 - markupPercent / 100);
}
