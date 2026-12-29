import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Mac Window Frame for Screenshots",
	description: "Put a screenshot in a Mac style window with red, yellow and green buttons, a title and a shadow. Light or dark bar, transparent background, PNG.",
	route: "/macos-window-frame",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/macos-window-frame");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="macos-window-frame" />
		</ToolLayout>
	);
}
