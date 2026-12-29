import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";
import FinanceCalculators from "@/components/tools/impl/FinanceCalculators";

export const metadata = generateToolMetadata({
	name: "FD Calculator India",
	description: "Work out the maturity value of a fixed deposit with quarterly compounding, or its monthly and quarterly payout, plus yearly interest and the TDS limit.",
	route: "/fd-calculator-india",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/fd-calculator-india");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<FinanceCalculators defaultTab="fd" />
		</ToolLayout>
	);
}
