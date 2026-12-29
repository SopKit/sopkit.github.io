import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import FreelanceHourlyRateCalculator from "@/components/tools/calculators/FreelanceHourlyRateCalculator";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Freelance Hourly Rate Calculator",
	description: "Work out the hourly and day rate you need as a freelancer from take-home pay, costs, tax, weeks off and the hours you can really bill. With a full breakdown.",
	route: "/freelance-hourly-rate-calculator",
	category: "calculators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/freelance-hourly-rate-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<FreelanceHourlyRateCalculator />
		</ToolLayout>
	);
}
