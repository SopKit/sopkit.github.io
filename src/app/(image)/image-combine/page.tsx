import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Image Combiner",
	description: "Join two or more pictures side by side or in a column. Sizes are matched without stretching, with an optional gap in any color.",
	route: "/image-combine",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-combine");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-combine" />
		</ToolLayout>
	);
}
