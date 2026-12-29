// Build cost of a website from hours and an hourly rate. The hours are starting
// points for the visitor to change, not market data.

export interface WorkItem {
	id: string;
	label: string;
	/** What the hours are for, shown under the field. */
	hint: string;
	hours: number;
	on: boolean;
}

export const STARTING_ITEMS: readonly WorkItem[] = [
	{ id: "design", label: "Design", hint: "Look, layout and one round of changes", hours: 16, on: true },
	{ id: "setup", label: "Set-up", hint: "CMS or framework, hosting, domain, forms, analytics", hours: 8, on: true },
	{ id: "content", label: "Writing and images", hint: "Set to 0 if you supply all text and photos", hours: 10, on: true },
	{ id: "shop", label: "Online shop", hint: "Products, cart, payment, shipping, tax", hours: 40, on: false },
	{ id: "booking", label: "Booking or member login", hint: "Accounts, calendar, e-mails", hours: 24, on: false },
	{ id: "language", label: "Second language", hint: "Structure only, translation is extra", hours: 12, on: false },
	{ id: "custom", label: "Custom feature", hint: "Anything a ready-made plugin cannot do", hours: 30, on: false },
];

export interface WebsiteCostInput {
	pages: number;
	hoursPerPage: number;
	items: readonly { hours: number; on: boolean }[];
	rate: number;
	/** Added for tests, fixes and changes of mind, in percent of the hours. */
	reservePercent: number;
	/** Hosting, domain and licences for a year. */
	yearlyFees: number;
	/** Upkeep after launch, hours a month. */
	upkeepHours: number;
}

export interface WebsiteCost {
	pageHours: number;
	itemHours: number;
	reserveHours: number;
	hours: number;
	/** Without the reserve. */
	low: number;
	/** With the reserve. */
	high: number;
	yearly: number;
	firstYear: number;
}

export function websiteCost(i: WebsiteCostInput): WebsiteCost {
	const pageHours = i.pages * i.hoursPerPage;
	const itemHours = i.items.reduce((sum, item) => sum + (item.on ? item.hours : 0), 0);
	const base = pageHours + itemHours;
	const reserveHours = (base * i.reservePercent) / 100;
	const yearly = i.yearlyFees + i.upkeepHours * 12 * i.rate;
	return {
		pageHours,
		itemHours,
		reserveHours,
		hours: base + reserveHours,
		low: base * i.rate,
		high: (base + reserveHours) * i.rate,
		yearly,
		firstYear: (base + reserveHours) * i.rate + yearly,
	};
}
