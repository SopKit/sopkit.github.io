import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Text Tables to CSV",
	description: "Extract aligned selectable PDF text to one CSV per page. Free PDF Text Tables to CSV on SopKit — Runs locally in your browser with most tools process on-device.",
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
