import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "8px Grid Calculator",
	description: "Snap sizes to an 8-point (or any) grid. Free 8px Grid Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/grid-calculator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/grid-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="grid-calculator" />
		</ToolLayout>
	);
}
