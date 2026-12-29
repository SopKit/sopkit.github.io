import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Webcam Photo",
	description: "Take a photo with your laptop, USB or phone camera and save it as PNG, JPG or WebP. Live preview, countdown and mirror option, with no upload.",
	route: "/webcam-photo",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/webcam-photo");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="webcam-photo" />
		</ToolLayout>
	);
}
