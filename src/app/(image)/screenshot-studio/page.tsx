import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Screenshot Beautifier",
	description: "Add a gradient background, rounded corners, a shadow and a caption to a screenshot. Pads to 16:9, 1:1 or 4:5 without cropping. Saves a full-size PNG.",
	route: "/screenshot-studio",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/screenshot-studio");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="screenshot-studio" />
		</ToolLayout>
	);
}
