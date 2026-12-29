import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "SQLite Viewer and Editor",
	description: "Open a SQLite .db file in your browser: browse and edit tables, run SQL, import CSV, export CSV or JSON, and download the changed database.",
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
