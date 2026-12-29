import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import BuiltInCalculators from "@/components/tools/built-ins/BuiltInCalculators";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Compound Interest Calculator",
	description: "Compound interest with yearly, quarterly, monthly or daily compounding and regular additions. See the future value, interest earned and effective yearly rate.",
	route: "/compound-interest-calculator",
	category: "calculators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/compound-interest-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BuiltInCalculators kind="compound-interest-calculator" />
		</ToolLayout>
	);
}
