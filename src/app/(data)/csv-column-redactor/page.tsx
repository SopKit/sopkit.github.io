import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSV Column Redactor",
	description: "Replace selected columns with fixed text or repeatable labels. Free CSV Column Redactor on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/csv-column-redactor",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/csv-column-redactor");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="csv-column-redactor" />
		</ToolLayout>
	);
}
