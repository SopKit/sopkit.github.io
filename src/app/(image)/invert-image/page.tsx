import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Invert Colors",
	description: "Negative of an image. Free Invert Colors on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/invert-image",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/invert-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="invert-image" />
		</ToolLayout>
	);
}
