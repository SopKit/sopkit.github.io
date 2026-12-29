import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { SukanyaCalculator } from "@/components/tools/calculators/NewHeroTools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Sukanya Samriddhi Yojana Calculator",
	description: "Work out the Sukanya Samriddhi maturity amount at 8.2%, with yearly or monthly deposits, the interest for all 21 years and her age when the account matures.",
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
