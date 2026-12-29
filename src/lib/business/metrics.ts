/** Formulas behind the small business and advertising calculators. */

export interface MetricField {
	key: string;
	label: string;
	value: string;
	/** Extra help under the field. */
	hint?: string;
	/** An empty optional field is left out of the result. */
	optional?: true;
	max?: number;
	integer?: true;
	/** Zero is refused, for divisors. */
	positive?: true;
}

export interface MetricRow {
	label: string;
	value: string;
	main?: true;
}

export interface MetricResult {
	rows: MetricRow[];
	notes?: string[];
	table?: { columns: string[]; rows: string[][] };
}

export interface MetricMode {
	value: string;
	label: string;
	fields: MetricField[];
	run: (v: Record<string, number | null>) => MetricResult;
}

/** A message shown to the visitor instead of a result. */
export class MetricError extends Error {}

const number = (value: number, digits = 2) => new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(value);

/** Two decimals for amounts, more for fractions of a cent so a tiny cost never shows as 0. */
export function formatAmount(value: number): string {
	const abs = Math.abs(value);
	if (abs > 0 && abs < 0.1) {
		return new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumSignificantDigits: 3 }).format(value);
	}
	return new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}

function formatPercent(value: number, digits = 2): string {
	const abs = Math.abs(value);
	if (abs > 0 && abs < 0.1) return `${new Intl.NumberFormat("en-US", { maximumSignificantDigits: 3 }).format(value)}%`;
	return `${number(value, abs < 1 ? Math.max(digits, 3) : digits)}%`;
}

const need = (value: number | null): number => value ?? 0;

/** 95% Wilson score interval of a proportion, in percent. */
export function wilsonInterval(success: number, total: number): [number, number] {
	const z = 1.959964;
	const p = success / total;
	const denominator = 1 + z ** 2 / total;
	const centre = (p + z ** 2 / (2 * total)) / denominator;
	const half = (z * Math.sqrt((p * (1 - p)) / total + z ** 2 / (4 * total ** 2))) / denominator;
	return [Math.max(0, centre - half) * 100, Math.min(1, centre + half) * 100];
}

/** Commission where each rate applies only to the sales inside its own band. */
export function tieredCommission(sales: number, tiers: { upTo: number; rate: number }[]): { band: string; amount: number; commission: number; rate: number }[] {
	const out: { band: string; amount: number; commission: number; rate: number }[] = [];
	let floor = 0;
	for (const tier of tiers) {
		if (sales <= floor) break;
		const amount = Math.min(sales, tier.upTo) - floor;
		out.push({
			band: Number.isFinite(tier.upTo) ? `${number(floor)} to ${number(tier.upTo)}` : `Above ${number(floor)}`,
			amount,
			commission: (amount * tier.rate) / 100,
			rate: tier.rate,
		});
		floor = tier.upTo;
	}
	return out;
}

/** Revenue of each month; month 1 is the first month at today's level. */
export function revenueProjection(first: number, growthPercent: number, months: number): number[] {
	return Array.from({ length: months }, (_, i) => first * (1 + growthPercent / 100) ** i);
}

export const METRICS: Record<string, { modesLabel: string; modes: MetricMode[] }> = {
	markup: {
		modesLabel: "What to work out",
		modes: [
			{
				value: "price",
				label: "Selling price",
				fields: [
					{ key: "cost", label: "Cost per unit", value: "60", positive: true },
					{ key: "markup", label: "Markup (%)", value: "50" },
				],
				run: (v) => markupResult(need(v.cost), need(v.cost) * (1 + need(v.markup) / 100), "Selling price"),
			},
			{
				value: "markup",
				label: "Markup",
				fields: [
					{ key: "cost", label: "Cost per unit", value: "60", positive: true },
					{ key: "price", label: "Selling price", value: "90", positive: true },
				],
				run: (v) => markupResult(need(v.cost), need(v.price), "Markup"),
			},
			{
				value: "margin",
				label: "From a margin",
				fields: [
					{ key: "cost", label: "Cost per unit", value: "60", positive: true },
					{ key: "margin", label: "Margin you want (%)", value: "40", hint: "Share of the selling price that is profit, below 100." },
				],
				run: (v) => {
					if (need(v.margin) >= 100) throw new MetricError("A margin must be below 100%, because the cost is always part of the price.");
					return markupResult(need(v.cost), need(v.cost) / (1 - need(v.margin) / 100), "Selling price");
				},
			},
			{
				value: "cost",
				label: "Highest cost",
				fields: [
					{ key: "price", label: "Selling price", value: "90", positive: true },
					{ key: "markup", label: "Markup you need (%)", value: "50" },
				],
				run: (v) => markupResult(need(v.price) / (1 + need(v.markup) / 100), need(v.price), "Cost per unit"),
			},
		],
	},
	commission: {
		modesLabel: "Commission type",
		modes: [
			{
				value: "flat",
				label: "One rate",
				fields: [
					{ key: "sales", label: "Sales", value: "12000" },
					{ key: "rate", label: "Commission rate (%)", value: "8", max: 100 },
					{ key: "base", label: "Base pay (optional)", value: "2000", optional: true },
					{ key: "target", label: "Total pay you want (optional)", value: "", optional: true },
				],
				run: (v) => {
					const commission = (need(v.sales) * need(v.rate)) / 100;
					const rows: MetricRow[] = [{ label: "Commission", value: formatAmount(commission), main: true }];
					if (v.base) rows.push({ label: "Commission + base pay", value: formatAmount(commission + v.base) });
					const notes: string[] = [];
					if (v.target !== null) {
						const missing = v.target - need(v.base);
						if (missing <= 0) notes.push("The base pay alone already reaches the total you want.");
						else if (!need(v.rate)) throw new MetricError("Enter a commission rate above zero to work out the sales you need.");
						else rows.push({ label: "Sales needed for the total you want", value: formatAmount((missing * 100) / need(v.rate)) });
					}
					return { rows, notes };
				},
			},
			{
				value: "tiered",
				label: "Tiered rates",
				fields: [
					{ key: "sales", label: "Sales", value: "80000" },
					{ key: "base", label: "Base pay (optional)", value: "", optional: true },
					{ key: "limit1", label: "First tier ends at", value: "25000", positive: true },
					{ key: "rate1", label: "First tier rate (%)", value: "5", max: 100 },
					{ key: "limit2", label: "Second tier ends at", value: "60000", positive: true },
					{ key: "rate2", label: "Second tier rate (%)", value: "8", max: 100 },
					{ key: "rate3", label: "Rate above the second tier (%)", value: "10", max: 100 },
				],
				run: (v) => {
					if (need(v.limit2) <= need(v.limit1)) throw new MetricError("The second tier has to end at a higher amount than the first.");
					const bands = tieredCommission(need(v.sales), [
						{ upTo: need(v.limit1), rate: need(v.rate1) },
						{ upTo: need(v.limit2), rate: need(v.rate2) },
						{ upTo: Number.POSITIVE_INFINITY, rate: need(v.rate3) },
					]);
					const commission = bands.reduce((sum, b) => sum + b.commission, 0);
					const rows: MetricRow[] = [{ label: "Commission", value: formatAmount(commission), main: true }];
					if (v.base) rows.push({ label: "Commission + base pay", value: formatAmount(commission + v.base) });
					if (need(v.sales) > 0) rows.push({ label: "Average rate on all sales", value: formatPercent((commission / need(v.sales)) * 100) });
					return {
						rows,
						table: {
							columns: ["Sales in this tier", "Amount", "Rate", "Commission"],
							rows: bands.map((b) => [b.band, formatAmount(b.amount), `${number(b.rate)}%`, formatAmount(b.commission)]),
						},
					};
				},
			},
		],
	},
	revenue: {
		modesLabel: "What to work out",
		modes: [
			{
				value: "projection",
				label: "Projection",
				fields: [
					{ key: "units", label: "Units or customers per month", value: "200" },
					{ key: "price", label: "Average price", value: "30" },
					{ key: "growth", label: "Monthly growth (%)", value: "5", hint: "Use a minus sign for a decline." },
					{ key: "months", label: "Months", value: "12", integer: true, positive: true, max: 120 },
				],
				run: (v) => {
					if (need(v.growth) < -100) throw new MetricError("Growth cannot be lower than -100%.");
					const months = revenueProjection(need(v.units) * need(v.price), need(v.growth), need(v.months));
					let running = 0;
					const flat = need(v.units) * need(v.price) * need(v.months);
					const total = months.reduce((sum, m) => sum + m, 0);
					if (!Number.isFinite(total)) throw new MetricError("These numbers grow beyond what can be calculated. Lower the growth or the months.");
					return {
						rows: [
							{ label: `Total over ${number(need(v.months))} ${need(v.months) === 1 ? "month" : "months"}`, value: formatAmount(total), main: true },
							{ label: "Month 1", value: formatAmount(months[0]) },
							{ label: `Month ${need(v.months)}`, value: formatAmount(months[months.length - 1]) },
							{ label: "Same period without growth", value: formatAmount(flat) },
						],
						table: {
							columns: ["Month", "Revenue", "Total so far"],
							rows: months.map((m, i) => {
								running += m;
								return [String(i + 1), formatAmount(m), formatAmount(running)];
							}),
						},
					};
				},
			},
			{
				value: "target",
				label: "Sales for a target",
				fields: [
					{ key: "target", label: "Revenue you want", value: "10000", positive: true },
					{ key: "price", label: "Average price", value: "30", positive: true },
					{ key: "days", label: "Selling days in the period", value: "30", integer: true, positive: true },
				],
				run: (v) => {
					const units = Math.ceil(Number((need(v.target) / need(v.price)).toPrecision(12)));
					return {
						rows: [
							{ label: "Units to sell", value: number(units), main: true },
							{ label: "Units per selling day", value: number(units / need(v.days), 1) },
							{ label: "Revenue from those units", value: formatAmount(units * need(v.price)) },
						],
					};
				},
			},
		],
	},
	"conversion-rate": {
		modesLabel: "What to work out",
		modes: [
			{
				value: "rate",
				label: "Conversion rate",
				fields: [
					{ key: "conversions", label: "Conversions", value: "145", integer: true },
					{ key: "visitors", label: "Visitors or sessions", value: "3500", integer: true, positive: true },
					{ key: "spend", label: "Money spent on this traffic (optional)", value: "", optional: true },
				],
				run: (v) => {
					const conversions = need(v.conversions);
					const visitors = need(v.visitors);
					if (conversions > visitors) throw new MetricError("There are more conversions than visitors. Count each visitor once, or use sessions for both numbers.");
					const [low, high] = wilsonInterval(conversions, visitors);
					const rows: MetricRow[] = [
						{ label: "Conversion rate", value: formatPercent((conversions / visitors) * 100), main: true },
						{ label: "Likely range (95%)", value: `${formatPercent(low)} to ${formatPercent(high)}` },
					];
					if (conversions > 0) rows.push({ label: "Visitors per conversion", value: number(visitors / conversions, 1) });
					if (v.spend !== null && conversions > 0) rows.push({ label: "Cost per conversion", value: formatAmount(v.spend / conversions) });
					return { rows, notes: conversions < 30 ? ["With fewer than about 30 conversions the rate can still move a lot. Look at the range, not the single number."] : [] };
				},
			},
			{
				value: "visitors",
				label: "Visitors needed",
				fields: [
					{ key: "goal", label: "Conversions you want", value: "250", integer: true, positive: true },
					{ key: "rate", label: "Conversion rate (%)", value: "4.14", positive: true, max: 100 },
				],
				run: (v) => ({ rows: [{ label: "Visitors needed", value: number(Math.ceil(Number(((need(v.goal) * 100) / need(v.rate)).toPrecision(12)))), main: true }] }),
			},
			{
				value: "compare",
				label: "Compare two",
				fields: [
					{ key: "ca", label: "Conversions, version A", value: "145", integer: true },
					{ key: "va", label: "Visitors, version A", value: "3500", integer: true, positive: true },
					{ key: "cb", label: "Conversions, version B", value: "182", integer: true },
					{ key: "vb", label: "Visitors, version B", value: "3480", integer: true, positive: true },
				],
				run: (v) => {
					if (need(v.ca) > need(v.va) || need(v.cb) > need(v.vb)) throw new MetricError("There are more conversions than visitors in one of the versions.");
					const a = need(v.ca) / need(v.va);
					const b = need(v.cb) / need(v.vb);
					const pooled = (need(v.ca) + need(v.cb)) / (need(v.va) + need(v.vb));
					const error = Math.sqrt(pooled * (1 - pooled) * (1 / need(v.va) + 1 / need(v.vb)));
					const z = error > 0 ? Math.abs(b - a) / error : 0;
					const significant = z >= 1.959964;
					return {
						rows: [
							{ label: "Version A", value: formatPercent(a * 100) },
							{ label: "Version B", value: formatPercent(b * 100) },
							{ label: "Change from A to B", value: a > 0 ? `${b >= a ? "+" : ""}${formatPercent(((b - a) / a) * 100, 1)}` : "A has no conversions", main: true },
							{ label: "Clear difference at the 95% level", value: significant ? "Yes" : "No" },
						],
						notes: [significant ? "A gap this size would be unusual if both versions converted equally well." : "A gap this size can happen by chance. Collect more visitors before you pick a winner."],
					};
				},
			},
		],
	},
	ctr: {
		modesLabel: "What to work out",
		modes: [
			{
				value: "ctr",
				label: "CTR",
				fields: [
					{ key: "clicks", label: "Clicks", value: "180", integer: true },
					{ key: "impressions", label: "Impressions", value: "9000", integer: true, positive: true },
				],
				run: (v) => {
					const rate = (need(v.clicks) / need(v.impressions)) * 100;
					const rows: MetricRow[] = [{ label: "Click-through rate", value: formatPercent(rate), main: true }];
					if (need(v.clicks) > 0) rows.push({ label: "Impressions per click", value: number(need(v.impressions) / need(v.clicks), 1) });
					return { rows, notes: rate > 100 ? ["More clicks than impressions: check that both numbers cover the same ad, page and dates."] : [] };
				},
			},
			{
				value: "clicks",
				label: "Clicks",
				fields: [
					{ key: "impressions", label: "Impressions", value: "50000", integer: true },
					{ key: "rate", label: "CTR (%)", value: "2", max: 100 },
				],
				run: (v) => ({ rows: [{ label: "Expected clicks", value: number((need(v.impressions) * need(v.rate)) / 100, 0), main: true }] }),
			},
			{
				value: "impressions",
				label: "Impressions",
				fields: [
					{ key: "clicks", label: "Clicks you want", value: "1000", integer: true, positive: true },
					{ key: "rate", label: "CTR (%)", value: "2", max: 100, positive: true },
				],
				run: (v) => ({
					rows: [{ label: "Impressions needed", value: number(Math.ceil(Number(((need(v.clicks) * 100) / need(v.rate)).toPrecision(12)))), main: true }],
				}),
			},
		],
	},
	cpc: {
		modesLabel: "What to work out",
		modes: [
			{
				value: "cpc",
				label: "CPC",
				fields: [
					{ key: "spend", label: "Ad spend", value: "500" },
					{ key: "clicks", label: "Clicks", value: "2000", integer: true, positive: true },
					{ key: "rate", label: "Conversion rate (%, optional)", value: "", optional: true, max: 100 },
				],
				run: (v) => {
					const cpc = need(v.spend) / need(v.clicks);
					const rows: MetricRow[] = [{ label: "Cost per click", value: formatAmount(cpc), main: true }];
					if (v.rate) rows.push({ label: "Cost per conversion", value: formatAmount((cpc * 100) / v.rate) });
					return { rows };
				},
			},
			{
				value: "clicks",
				label: "Clicks for a budget",
				fields: [
					{ key: "budget", label: "Budget", value: "750" },
					{ key: "cpc", label: "Cost per click", value: "0.60", positive: true },
				],
				run: (v) => ({ rows: [{ label: "Clicks you can buy", value: number(Math.floor(Number((need(v.budget) / need(v.cpc)).toPrecision(12)))), main: true }] }),
			},
			{
				value: "max",
				label: "Highest bid",
				fields: [
					{ key: "cpa", label: "Most you can pay for one sale", value: "20" },
					{ key: "rate", label: "Conversion rate (%)", value: "3", max: 100 },
				],
				run: (v) => ({
					rows: [{ label: "Highest cost per click", value: formatAmount((need(v.cpa) * need(v.rate)) / 100), main: true }],
					notes: ["At this price every sale costs exactly the amount you entered. Bid lower to keep more."],
				}),
			},
		],
	},
	roas: {
		modesLabel: "What to work out",
		modes: [
			{
				value: "roas",
				label: "ROAS",
				fields: [
					{ key: "revenue", label: "Revenue from ads", value: "3500" },
					{ key: "spend", label: "Ad spend", value: "1000", positive: true },
					{ key: "margin", label: "Gross margin (%, optional)", value: "40", optional: true, max: 100, hint: "What is left of each sale after product, shipping and payment costs." },
				],
				run: (v) => {
					const ratio = need(v.revenue) / need(v.spend);
					const rows: MetricRow[] = [
						{ label: "ROAS", value: `${number(ratio)}x`, main: true },
						{ label: "As a percentage", value: formatPercent(ratio * 100) },
					];
					const notes: string[] = [];
					if (v.margin) {
						const profit = (need(v.revenue) * v.margin) / 100 - need(v.spend);
						rows.push({ label: "Break-even ROAS", value: `${number(100 / v.margin)}x` });
						rows.push({ label: profit >= 0 ? "Profit after ad spend" : "Loss after ad spend", value: formatAmount(Math.abs(profit)) });
						notes.push(profit >= 0 ? "The ads earn more than they cost at this margin." : "Sales are coming in, but the margin on them does not cover the ads.");
					}
					return { rows, notes };
				},
			},
			{
				value: "target",
				label: "Revenue for a target",
				fields: [
					{ key: "spend", label: "Ad spend", value: "1000" },
					{ key: "target", label: "Target ROAS (x)", value: "4", hint: "4 means 4 in revenue for every 1 spent." },
				],
				run: (v) => ({ rows: [{ label: "Revenue needed", value: formatAmount(need(v.spend) * need(v.target)), main: true }] }),
			},
			{
				value: "spend",
				label: "Highest spend",
				fields: [
					{ key: "revenue", label: "Revenue expected from ads", value: "12000" },
					{ key: "target", label: "Target ROAS (x)", value: "4", positive: true },
				],
				run: (v) => ({ rows: [{ label: "Highest ad spend", value: formatAmount(need(v.revenue) / need(v.target)), main: true }] }),
			},
		],
	},
};

function markupResult(cost: number, price: number, main: string): MetricResult {
	const profit = price - cost;
	const values: Record<string, string> = {
		"Cost per unit": formatAmount(cost),
		"Selling price": formatAmount(price),
		Markup: formatPercent((profit / cost) * 100),
		Margin: formatPercent((profit / price) * 100),
		[profit < 0 ? "Loss per unit" : "Profit per unit"]: formatAmount(Math.abs(profit)),
	};
	return {
		rows: Object.entries(values)
			.sort(([a], [b]) => (a === main ? -1 : b === main ? 1 : 0))
			.map(([label, value]) => ({ label, value, ...(label === main ? { main: true as const } : {}) })),
		notes: profit < 0 ? ["The selling price is below the cost, so every unit loses money."] : [],
	};
}
