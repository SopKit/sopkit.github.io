import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSS Blob Generator",
	description: "Organic blob shapes with pure border-radius. Free CSS Blob Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/css-blob-generator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/css-blob-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="css-blob-generator" />
		</ToolLayout>
	);
}
