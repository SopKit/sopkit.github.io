import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Add / Subtract Days",
	description: "The date N days before or after another. Free Add / Subtract Days on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/add-days",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/add-days");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="add-days" />
		</ToolLayout>
	);
}
