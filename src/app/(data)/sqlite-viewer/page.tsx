import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "SQLite Database Viewer",
	description: "Inspect the tables, indexes and schema of a local SQLite database. Free SQLite Database Viewer on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/sqlite-viewer",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/sqlite-viewer");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="sqlite-viewer" />
		</ToolLayout>
	);
}
