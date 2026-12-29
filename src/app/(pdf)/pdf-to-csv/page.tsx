import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF to CSV",
	description: "Extract tables from a PDF to CSV. Empty cells stay in their column, numbers are ready for sums, wrapped cells are joined, and tables may span pages.",
	route: "/pdf-to-csv",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-to-csv");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-to-csv" />
		</ToolLayout>
	);
}
