import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Batch Image Processor",
	description: "Resize, convert and compress many images to a ZIP. Free Batch Image Processor on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/batch-images",
	category: "files",
});

export default function ToolPage() {
	const tool = getToolByRoute("/batch-images");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="batch-images" />
		</ToolLayout>
	);
}
