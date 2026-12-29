import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Random Team Maker",
	description: "Shuffle participants into teams with balanced sizes. Free Random Team Maker on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/random-team-maker",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/random-team-maker");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="random-team-maker" />
		</ToolLayout>
	);
}
