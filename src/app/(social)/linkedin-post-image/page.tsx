import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "LinkedIn Post Image Maker",
	description: "Make a LinkedIn post image at 1080 × 1350, 1080 × 1080 or 1200 × 627 with a headline and photo. Uses the shapes LinkedIn does not crop.",
	route: "/linkedin-post-image",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/linkedin-post-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="linkedin-post-image" />
		</ToolLayout>
	);
}
