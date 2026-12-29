import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Add Caption to Image",
	description: "A clean caption bar above or below an image. Free Add Caption to Image on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/add-caption",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/add-caption");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="add-caption" />
		</ToolLayout>
	);
}
