import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Purchase Order Generator",
	description: "Purchase orders to send to suppliers. Free Purchase Order Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/purchase-order",
	category: "business",
});

export default function ToolPage() {
	const tool = getToolByRoute("/purchase-order");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="purchase-order" />
		</ToolLayout>
	);
}
