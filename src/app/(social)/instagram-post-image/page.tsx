import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Instagram Post Maker",
	description: "Make an Instagram post at 1080 × 1350, 1080 × 1080, 3:4 or landscape with a headline and photo. Stays within the shapes the app does not crop.",
	route: "/instagram-post-image",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/instagram-post-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="instagram-post-image" />
		</ToolLayout>
	);
}
