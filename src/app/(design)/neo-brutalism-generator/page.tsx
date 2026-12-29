import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Neo-Brutalism Generator",
	description: "Thick borders, hard shadows and tactile states. Free Neo-Brutalism Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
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
