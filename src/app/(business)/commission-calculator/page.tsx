import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Commission Calculator",
	description: "Sales commission and total earnings. Free Commission Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/commission-calculator",
	category: "business",
});

export default function ToolPage() {
	const tool = getToolByRoute("/commission-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="commission-calculator" />
		</ToolLayout>
	);
}
