import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Frequency Sweep",
	description: "A tone gliding from low to high, test speakers and hearing. Free Frequency Sweep on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/frequency-sweep",
	category: "audio",
});

export default function ToolPage() {
	const tool = getToolByRoute("/frequency-sweep");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="frequency-sweep" />
		</ToolLayout>
	);
}
