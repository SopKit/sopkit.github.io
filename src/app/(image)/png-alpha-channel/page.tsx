import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PNG Alpha Channel Extractor",
	description: "Extract the alpha channel of a PNG as a grayscale mask, fill transparency with a color, or invert it. Counts clear pixels. Still PNG, up to 8 MP.",
	route: "/png-alpha-channel",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/png-alpha-channel");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="png-alpha-channel" />
		</ToolLayout>
	);
}
