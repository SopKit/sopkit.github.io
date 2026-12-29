import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Posterize Image",
	description: "Reduce to a few color levels. Free Posterize Image on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/posterize-image",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/posterize-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="posterize-image" />
		</ToolLayout>
	);
}
