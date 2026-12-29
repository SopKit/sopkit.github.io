import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON Sort Keys",
	description: "Alphabetize keys at every level. Free JSON Sort Keys on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/json-sort-keys",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/json-sort-keys");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="json-sort-keys" />
		</ToolLayout>
	);
}
