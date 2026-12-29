import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSV Viewer and Editor",
	description: "Open a CSV or TSV file as a table. Edit cells, search, sort, see column statistics and charts, and save it with leading zeros and long numbers intact.",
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
