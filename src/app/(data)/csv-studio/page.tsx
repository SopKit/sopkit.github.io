import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSV Studio",
	description: "Explore, profile, clean, chart and export tabular data. Free CSV Studio on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/csv-studio",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/csv-studio");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="csv-studio" />
		</ToolLayout>
	);
}
