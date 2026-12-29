import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Quote / Estimate Generator",
	description: "Price quotes with validity dates. Free Quote / Estimate Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/quote-generator",
	category: "business",
});

export default function ToolPage() {
	const tool = getToolByRoute("/quote-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="quote-generator" />
		</ToolLayout>
	);
}
