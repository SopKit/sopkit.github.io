import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CPC Calculator",
	description: "Cost per click. Free CPC Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/cpc-calculator",
	category: "business",
});

export default function ToolPage() {
	const tool = getToolByRoute("/cpc-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="cpc-calculator" />
		</ToolLayout>
	);
}
