import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "World Clock",
	description: "Current time across cities and time zones. Free World Clock on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/world-clock",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/world-clock");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="world-clock" />
		</ToolLayout>
	);
}
