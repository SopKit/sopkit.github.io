import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Simple Bill Generator",
	description: "A quick bill for a customer. Free Simple Bill Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/bill-generator",
	category: "business",
});

export default function ToolPage() {
	const tool = getToolByRoute("/bill-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="bill-generator" />
		</ToolLayout>
	);
}
