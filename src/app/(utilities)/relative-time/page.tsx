import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Relative Time",
	description: "“3 days ago” or “in 2 hours” for any date. Free Relative Time on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/relative-time",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/relative-time");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="relative-time" />
		</ToolLayout>
	);
}
