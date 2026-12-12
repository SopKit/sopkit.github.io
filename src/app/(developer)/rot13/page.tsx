import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "ROT13",
	description: "The classic letter-rotation cipher. Runs locally in your browser with most tools process on-device. Fast, free, and no signup needed.",
	route: "/rot13",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/rot13");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="rot13" />
		</ToolLayout>
	);
}
