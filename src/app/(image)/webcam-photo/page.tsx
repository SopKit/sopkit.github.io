import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Webcam Photo",
	description: "Take photos with your camera, with a countdown. Free Webcam Photo on SopKit. Runs locally in your browser, with no signup and nothing to install.",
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
