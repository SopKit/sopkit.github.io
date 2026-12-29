import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Colorize Image",
	description: "Tint a whole image with one color. Free Colorize Image on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/colorize-image",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/colorize-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="colorize-image" />
		</ToolLayout>
	);
}
