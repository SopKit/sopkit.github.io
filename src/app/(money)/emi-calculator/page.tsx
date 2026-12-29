import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";
import BuiltInCalculators from "@/components/tools/built-ins/BuiltInCalculators";

export const metadata = generateToolMetadata({
	name: "EMI Calculator for Loans",
	description: "Work out the EMI on a home, car or personal loan, with total interest and the balance left after each year. Example: ₹10 lakh at 9% for 20 years is ₹8,997.",
	route: "/emi-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/emi-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BuiltInCalculators kind="loan-calculator" />
		</ToolLayout>
	);
}
