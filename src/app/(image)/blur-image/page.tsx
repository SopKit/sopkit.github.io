import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Blur Image",
	description: "Blur a whole image by an exact radius in pixels, for backgrounds and wallpapers. Clean borders, small files, and a clear warning about hiding text with blur.",
	route: "/blur-image",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/blur-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="blur-image" />
		</ToolLayout>
	);
}
