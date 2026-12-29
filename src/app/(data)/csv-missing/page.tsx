import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Missing Value Analyzer",
	description: "Find empty cells per column at a glance. Free Missing Value Analyzer on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/csv-missing",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/csv-missing");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="csv-missing" />
		</ToolLayout>
	);
}
