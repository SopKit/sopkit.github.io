import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "X (Twitter) Header Maker",
	description: "Make a 1500 × 500 X (Twitter) header. Shows the 60 px that can be cut off and the area behind your profile photo, and keeps text clear of both.",
	route: "/x-header-image",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/x-header-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="x-header-image" />
		</ToolLayout>
	);
}
