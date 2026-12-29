import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSV Formatter",
	description: "Normalize quoting, trim cells and fix line endings. Free CSV Formatter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/csv-formatter",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/csv-formatter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="csv-formatter" />
		</ToolLayout>
	);
}
