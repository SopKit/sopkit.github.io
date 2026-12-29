import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Social Media Image Maker",
	description: "Make post images, banners and thumbnails in 22 sizes from one headline and photo. Shows what a profile photo or button will cover. No watermark.",
	route: "/social-image-maker",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/social-image-maker");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="social-image-maker" />
		</ToolLayout>
	);
}
