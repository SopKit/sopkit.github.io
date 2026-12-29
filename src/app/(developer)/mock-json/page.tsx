import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Mock JSON Generator",
	description: "Synthetic JSON records from a schema. Free Mock JSON Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/mock-json",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/mock-json");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="mock-json" />
		</ToolLayout>
	);
}
