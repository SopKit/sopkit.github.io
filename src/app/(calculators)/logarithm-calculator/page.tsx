import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Logarithm Calculator",
	description: "log in any base, ln and log₂. Free Logarithm Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/logarithm-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/logarithm-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="logarithm-calculator" />
		</ToolLayout>
	);
}
