import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Neo-Brutalism Generator",
	description: "Make a hard-shadow button with hover, press and focus states you can try in the preview. The copied CSS does not lose clicks near the button edge.",
	route: "/neo-brutalism-generator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/neo-brutalism-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="neo-brutalism-generator" />
		</ToolLayout>
	);
}
