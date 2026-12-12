import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "SQLite Playground",
	description: "Query or edit a local SQLite database and import CSV data. Free SQLite Playground on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/sqlite-playground",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/sqlite-playground");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="sqlite-playground" />
		</ToolLayout>
	);
}
