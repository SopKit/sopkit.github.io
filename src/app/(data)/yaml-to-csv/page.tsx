import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "YAML to CSV",
	description: "Convert a YAML sequence of maps into a CSV table. Free YAML to CSV on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/yaml-to-csv",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/yaml-to-csv");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="yaml-to-csv" />
		</ToolLayout>
	);
}
