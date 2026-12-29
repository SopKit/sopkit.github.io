import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Stitch Images (Side by Side)",
	description: "Join images left to right. Free Stitch Images (Side by Side) on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/screenshot-stitch-horizontal",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/screenshot-stitch-horizontal");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="screenshot-stitch-horizontal" />
		</ToolLayout>
	);
}
