import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import TaxCalculator from "@/components/tools/calculators/TaxCalculator";

export const metadata = generateToolMetadata({
	name: "Income Tax Calculator 2026-27",
	description: "Compare old and new regime tax for 2026-27 with your own deductions. See which is lower, the full working, and how much you must deduct before the old one wins.",
	route: "/income-tax-calculator",
	category: "calculators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/income-tax-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<TaxCalculator />
		</ToolLayout>
	);
}
