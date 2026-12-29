import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON-LD Builder",
	description: "Fill in a form and copy ready JSON-LD for articles, products, local businesses, events, recipes, videos and jobs, checked against Google's required fields.",
	route: "/json-ld-builder",
	category: "seo",
});

export default function ToolPage() {
	const tool = getToolByRoute("/json-ld-builder");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="json-ld-builder" />
		</ToolLayout>
	);
}
