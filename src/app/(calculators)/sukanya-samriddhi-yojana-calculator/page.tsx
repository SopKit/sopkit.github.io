import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { SukanyaCalculator } from "@/components/tools/calculators/NewHeroTools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Sukanya Samriddhi Yojana Calculator",
	description: "Calculate Sukanya Samriddhi Yojana maturity value, total deposits and interest with the 15-year deposit and 21-year maturity rules. Free, no signup.",
	route: "/sukanya-samriddhi-yojana-calculator",
	category: "calculators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/sukanya-samriddhi-yojana-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<SukanyaCalculator />
		</ToolLayout>
	);
}
