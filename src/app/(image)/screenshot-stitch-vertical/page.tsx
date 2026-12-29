import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Stitch Screenshots (Vertical)",
	description: "Combine screenshots into one long image. Free Stitch Screenshots (Vertical) on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/screenshot-stitch-vertical",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/screenshot-stitch-vertical");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="screenshot-stitch-vertical" />
		</ToolLayout>
	);
}
