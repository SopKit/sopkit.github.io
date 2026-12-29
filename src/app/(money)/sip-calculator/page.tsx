import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";
import FinanceCalculators from "@/components/tools/impl/FinanceCalculators";

export const metadata = generateToolMetadata({
	name: "SIP Calculator",
	description: "Estimate what a monthly SIP could be worth. ₹5,000 a month for 10 years at 12% is about ₹11.62 lakh. Shows the gain, a CAGR version and every year's value.",
	route: "/sip-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/sip-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<FinanceCalculators defaultTab="sip" />
		</ToolLayout>
	);
}
