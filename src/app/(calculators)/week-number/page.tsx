import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Week Number",
	description: "ISO week number, day of year and week date ranges. Free Week Number on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/week-number",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/week-number");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="week-number" />
		</ToolLayout>
	);
}
