import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Reverse Audio",
	description: "Play a recording backwards. Free Reverse Audio on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/reverse-audio",
	category: "audio",
});

export default function ToolPage() {
	const tool = getToolByRoute("/reverse-audio");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="reverse-audio" />
		</ToolLayout>
	);
}
