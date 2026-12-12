import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Split CSV by Column Value",
	description: "Export a ZIP with one CSV for each distinct column value. Free Split CSV by Column Value on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/csv-split-by-value",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/csv-split-by-value");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="csv-split-by-value" />
		</ToolLayout>
	);
}
