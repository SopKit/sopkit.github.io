import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Text Tables to Excel",
	description: "Extract aligned selectable PDF text to separate workbook sheets. Free PDF Text Tables to Excel on SopKit — Runs locally in your browser with most tools process on-device.",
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
