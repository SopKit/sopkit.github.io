import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Code to Image",
	description: "Beautiful highlighted code screenshots for slides and posts. Free Code to Image on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/code-to-image",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/code-to-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="code-to-image" />
		</ToolLayout>
	);
}
