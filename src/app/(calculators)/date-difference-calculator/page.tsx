import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import { generateToolMetadata } from "@/lib/seo";


export const metadata = generateToolMetadata({
	name: "Date Difference Calculator",
	description: "Count the days between two dates, with or without the last day, and see the gap in weeks, months and weekdays. Public holidays are not taken off.",
	route: "/date-difference-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/date-difference-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId={tool.id} />
		</ToolLayout>
	);
}
