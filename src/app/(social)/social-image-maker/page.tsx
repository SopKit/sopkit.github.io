import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Social Image Maker",
	description: "Post images for every platform, photo, background, headline. Free Social Image Maker on SopKit. Runs locally in your browser, with no signup or install.",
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
