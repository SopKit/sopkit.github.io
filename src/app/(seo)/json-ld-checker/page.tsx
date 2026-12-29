import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON-LD Structure Checker",
	description: "Paste JSON-LD or page HTML to check it against Google's required properties. Finds missing fields, bad prices, dates and links, and retired result types.",
	route: "/json-ld-checker",
	category: "seo",
});

export default function ToolPage() {
	const tool = getToolByRoute("/json-ld-checker");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="json-ld-checker" />
		</ToolLayout>
	);
}
