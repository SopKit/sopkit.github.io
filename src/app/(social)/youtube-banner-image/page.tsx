import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "YouTube Banner (2560×1440)",
	description: "Channel art with the TV/desktop/mobile safe area. Free YouTube Banner (2560×1440) on SopKit. Works in your browser, with no signup and nothing to install.",
	route: "/youtube-banner-image",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/youtube-banner-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="youtube-banner-image" />
		</ToolLayout>
	);
}
