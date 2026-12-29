import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Daily Water Intake Calculator",
	description: "How much water to drink a day by US, EU and Indian guidelines, in litres, ounces and glasses. Includes a sweat check for exercise and what the rules mean.",
	route: "/water-intake-calculator",
	category: "calculators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/water-intake-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<>
			<ToolLayout breadcrumbs={[]} tool={tool} showHireMe={true}>
				<IntentToolDispatcher toolId={tool.id} />
			</ToolLayout>
		</>
	);
}
