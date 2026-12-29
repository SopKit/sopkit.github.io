import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import { generateToolMetadata } from "@/lib/seo";


export const metadata = generateToolMetadata({
	name: "Working Days Calculator",
	description: "Count working days between two dates or find the date after a number of them. Choose your own days off and add holidays by hand or from official lists.",
	route: "/working-days-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/working-days-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId={tool.id} />
		</ToolLayout>
	);
}
