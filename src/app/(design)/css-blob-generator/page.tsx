import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSS Blob Generator",
	description: "Make organic blob shapes with one border-radius line of eight values. Random shapes, gradient and slow morphing. No dents possible: that needs SVG.",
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
