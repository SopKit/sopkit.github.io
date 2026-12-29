import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Add Watermark to Photos",
	description: "Put your name or logo on one photo or a whole set. Nine positions or a repeated pattern, with size, opacity and angle. Sets download as a zip.",
	route: "/image-watermark",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-watermark");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId={tool.id} />
		</ToolLayout>
	);
}
