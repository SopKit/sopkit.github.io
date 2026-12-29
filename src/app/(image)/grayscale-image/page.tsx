import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Grayscale Image",
	description: "Convert a photo to black and white. Free Grayscale Image on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/grayscale-image",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/grayscale-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="grayscale-image" />
		</ToolLayout>
	);
}
