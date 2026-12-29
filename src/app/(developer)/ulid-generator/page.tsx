import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "ULID Generator",
	description: "Generate sortable Crockford Base32 identifiers. Free ULID Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/ulid-generator",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/ulid-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="ulid-generator" />
		</ToolLayout>
	);
}
