import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BuiltInCalculators from "@/components/tools/built-ins/BuiltInCalculators";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Sales Tax Calculator",
	description: "Add sales tax to a price, take it out of a total, or find the rate from a receipt. Works with any combined state and local rate, rounded to the cent.",
	route: "/sales-tax-calculator",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/sales-tax-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BuiltInCalculators kind="sales-tax-calculator" />
		</ToolLayout>
	);
}
