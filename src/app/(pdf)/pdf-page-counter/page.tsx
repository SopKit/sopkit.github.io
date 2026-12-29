import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Page Counter",
	description: "Count the pages of one PDF or a whole batch, with a total and a CSV table. Shows paper sizes and sheets needed; locked files need their password.",
	route: "/pdf-page-counter",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-page-counter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-page-counter" />
		</ToolLayout>
	);
}
