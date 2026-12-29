import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Revenue Calculator",
	description: "Revenue now and projected with monthly growth. Free Revenue Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/revenue-calculator",
	category: "business",
});

export default function ToolPage() {
	const tool = getToolByRoute("/revenue-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="revenue-calculator" />
		</ToolLayout>
	);
}
