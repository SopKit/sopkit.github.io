import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF to Excel",
	description: "Convert PDF tables to Excel with real numbers you can add up. Empty cells keep their column, codes like 007 keep their zeros, and long tables are joined.",
	route: "/pdf-to-xlsx",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-to-xlsx");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-to-xlsx" />
		</ToolLayout>
	);
}
