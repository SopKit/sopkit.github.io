import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "ISO 8601 Formatter",
	description: "A date in ISO 8601, RFC 2822, Unix and more. Free ISO 8601 Formatter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/iso-8601-formatter",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/iso-8601-formatter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="iso-8601-formatter" />
		</ToolLayout>
	);
}
