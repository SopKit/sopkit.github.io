import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Packing Slip",
	description: "Shipment contents without prices. Free Packing Slip on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/packing-slip",
	category: "business",
});

export default function ToolPage() {
	const tool = getToolByRoute("/packing-slip");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="packing-slip" />
		</ToolLayout>
	);
}
