import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "YouTube Banner Maker",
	description: "Make a 2560 × 1440 YouTube banner. The 1544 × 422 strip that phones, computers and TVs all show is outlined, and your text is fitted into it.",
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
