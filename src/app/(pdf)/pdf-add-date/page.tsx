import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Add Date to PDF",
	description: "Stamp today’s (or any) date on every page. Free Add Date to PDF on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-add-date",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-add-date");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-add-date" />
		</ToolLayout>
	);
}
