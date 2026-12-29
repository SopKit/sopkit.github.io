import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Scientific Calculator",
	description: "Trigonometry, logs, powers, factorials and history. Free Scientific Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/scientific-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/scientific-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="scientific-calculator" />
		</ToolLayout>
	);
}
