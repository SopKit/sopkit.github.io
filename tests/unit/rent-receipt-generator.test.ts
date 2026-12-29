import { describe, expect, test } from "bun:test";
import { buildReceipts, checkRent, highestYearlyRent, needsStamp, panProblem, receiptHtml, rupees, rupeesInWords, type RentInput } from "@/lib/business/rent-receipt";

const base: RentInput = {
	tenant: "Asha Rao",
	landlord: "R. Mehta",
	pan: "ABCPE1234F",
	address: "Flat 4, Pune",
	rent: "18,500",
	from: "2025-04",
	to: "2026-03",
	every: 1,
	mode: "Cash",
	reference: "",
};

describe("rent-receipt-generator", () => {
	test("a financial year gives 12 receipts dated on the last day of each month, in any time zone", () => {
		const zone = process.env.TZ;
		for (const tz of ["Asia/Kolkata", "America/Los_Angeles", "Pacific/Auckland"]) {
			process.env.TZ = tz;
			const list = buildReceipts(base);
			expect(list).toHaveLength(12);
			expect(list.map((r) => r.date)).toEqual(["2025-04-30", "2025-05-31", "2025-06-30", "2025-07-31", "2025-08-31", "2025-09-30", "2025-10-31", "2025-11-30", "2025-12-31", "2026-01-31", "2026-02-28", "2026-03-31"]);
			expect(list[0].period).toBe("April 2025");
		}
		process.env.TZ = zone;
	});
	test("longer periods, with a short last one", () => {
		const quarters = buildReceipts({ ...base, every: 3, to: "2025-10" });
		expect(quarters.map((r) => [r.period, r.months, r.amount])).toEqual([
			["Apr to Jun 2025", 3, 55500],
			["Jul to Sep 2025", 3, 55500],
			["October 2025", 1, 18500],
		]);
		expect(buildReceipts({ ...base, every: 12 })[0].period).toBe("Apr 2025 to Mar 2026");
		expect(buildReceipts({ ...base, from: "2024-02", to: "2024-02" })[0].date).toBe("2024-02-29");
	});
	test("amounts in Indian digits and words", () => {
		expect(rupees(2220000)).toBe("₹22,20,000");
		expect(rupees(999)).toBe("₹999");
		expect(rupees(12345678.5)).toBe("₹1,23,45,678.50");
		expect(rupeesInWords(18500)).toBe("Rupees Eighteen Thousand Five Hundred Only");
		expect(rupeesInWords(120000)).toBe("Rupees One Lakh Twenty Thousand Only");
		expect(rupeesInWords(10000001)).toBe("Rupees One Crore One Only");
		expect(rupeesInWords(1050.5)).toBe("Rupees One Thousand Fifty and Fifty Paise Only");
	});
	test("PAN is asked for only above one lakh in a financial year", () => {
		expect(highestYearlyRent(base)).toBe(222000);
		expect(checkRent({ ...base, pan: "" }).notes.join()).toContain("Form 124");
		// 8,333 x 12 = 99,996; two half years never add up across March.
		expect(checkRent({ ...base, pan: "", rent: "8333" }).notes).toEqual([]);
		expect(highestYearlyRent({ rent: "15000", from: "2025-10", to: "2026-09" })).toBe(90000);
		expect(panProblem("ABCDE1234F")).toContain("shape");
		expect(panProblem("abcpe1234f")).toBeNull();
	});
	test("stamp above five thousand, not at it", () => {
		expect([needsStamp(5000), needsStamp(5000.01)]).toEqual([false, true]);
	});
	test("the printed text: words, stamp box and escaped names", () => {
		const input = { ...base, tenant: "A <b> & Sons", rent: "5000" };
		const small = receiptHtml(buildReceipts(input)[0], input);
		expect(small).toContain("A &lt;b&gt; &amp; Sons");
		expect(small).toContain("₹5,000</b> (Rupees Five Thousand Only) as rent for <b>April 2025</b>");
		expect(small).not.toContain("revenue stamp");
		expect(receiptHtml(buildReceipts(base)[0], base)).toContain("revenue stamp");
		expect(receiptHtml(buildReceipts(base)[0], { ...base, stampBox: false })).not.toContain("revenue stamp");
		const pounds = receiptHtml(buildReceipts(base)[0], { ...base, currency: "GBP" });
		expect(pounds).toContain("£18,500");
		expect(pounds).not.toContain("Rupees");
	});
	test("mistakes are named", () => {
		expect(checkRent({ ...base, rent: "-5" }).errors.rent).toBeDefined();
		expect(checkRent({ ...base, to: "2025-01" }).errors.to).toContain("before");
		expect(checkRent({ ...base, to: "2035-01" }).errors.to).toContain("36");
		expect(checkRent(base, "2026-01-15").notes[0]).toContain("3 of these receipts are dated after today");
		expect(buildReceipts({ ...base, rent: "abc" })).toEqual([]);
	});
});
