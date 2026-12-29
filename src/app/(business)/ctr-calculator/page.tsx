import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CTR Calculator",
	description: "Click-through rate from impressions and clicks. Free CTR Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/ctr-calculator",
	category: "business",
});

export default function ToolPage() {
	const tool = getToolByRoute("/ctr-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="ctr-calculator" />
		</ToolLayout>
	);
}
