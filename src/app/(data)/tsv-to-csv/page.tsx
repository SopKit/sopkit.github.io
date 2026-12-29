import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "TSV to CSV",
	description: "Tab-separated to comma-separated, with correct quoting. Free TSV to CSV on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/tsv-to-csv",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/tsv-to-csv");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="tsv-to-csv" />
		</ToolLayout>
	);
}
