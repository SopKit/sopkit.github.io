import { constructPageMetadata } from "@/seo/metadata";
import type { Metadata } from "next";
import HubPage from "@/components/seo/HubPage";
import { pickTools } from "../pick-tools";

export const metadata: Metadata = constructPageMetadata({
	title: "Finance Calculators: Loans, Tax, SIP and FD | SopKit",
	description: "EMI, home loan eligibility, SIP, SWP, FD, EPF, gratuity, income tax for FY 2026-27, GST and salary calculators, with the assumption behind each result.",
	pathname: "/finance-tools",
});

const groups = [
	{
		heading: "Loans",
		blurb: "What a loan costs in total, not only per month.",
		tools: pickTools(["emi-calculator", "home-loan-eligibility-calculator", "car-loan-calculator", "mortgage-calculator", "simple-interest"]),
	},
	{
		heading: "Saving and investing",
		blurb: "Fixed returns first, market returns after them.",
		tools: pickTools(["fd-calculator-india", "rd-calculator", "epf-calculator", "sip-calculator", "step-up-sip-calculator", "lumpsum-calculator", "swp-calculator", "compound-interest-calculator", "savings-goal-calculator", "cagr-calculator", "inflation-calculator"]),
	},
	{
		heading: "Salary and tax",
		blurb: "Based on Indian rules, with the year on the page.",
		tools: pickTools(["salary-calculator-india", "income-tax-calculator", "gratuity-calculator", "salary-hike-calculator", "gst-calculator"]),
	},
	{
		heading: "Prices and property",
		blurb: "For sellers and landlords.",
		tools: pickTools(["profit-margin-calculator", "markup-calculator", "break-even-calculator", "vat-calculator", "paypal-fee-calculator", "property-roi-calculator", "rent-affordability-calculator"]),
	},
];

export default function FinanceToolsHub() {
	return (
		<HubPage
			title="Finance Tools"
			description="Calculators for loans, savings, salary and tax, mostly with Indian rules. Each result is an estimate that depends on the rate you type, so note the rate next to the answer."
			route="/finance-tools"
			tools={groups.flatMap((group) => group.tools)}
			groups={groups}
			badge="Finance calculators"
			guideTitle="Reading the result"
			guidePoints={[
				"Compare loans by the total you repay. A longer term lowers the EMI and raises the interest.",
				"For a SIP or a lump sum, run the sum again with a return two points lower. If the plan fails there, it was too tight.",
				"Tax and TDS limits change with the Budget. Check that the year on the page is the year you are filing for.",
				"Keep margin and markup apart. A 50% markup is a 33.3% margin.",
			]}
			faqs={[
				{ question: "Are the results official?", answer: "No. They are estimates. Your bank, your employer or a tax adviser has the figure that counts." },
				{ question: "Which GST rates can I use?", answer: "Any rate: you type it. Since 22 September 2025 most goods and services are taxed at 5% or 18%, with 40% for a short list, while older invoices still show 12% and 28%." },
				{ question: "Is what I type sent anywhere?", answer: "No. The sums run in your browser." },
			]}
		/>
	);
}
