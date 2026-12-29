import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Mock CSV Generator",
	description: "Synthetic CSV datasets from a schema. Free Mock CSV Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/mock-csv",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/mock-csv");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="mock-csv" />
		</ToolLayout>
	);
}
