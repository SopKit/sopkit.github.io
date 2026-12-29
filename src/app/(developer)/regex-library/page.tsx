import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Regex Patterns",
	description: "Ready-made patterns for emails, URLs, dates and more. Free Regex Patterns on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/regex-library",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/regex-library");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="regex-library" />
		</ToolLayout>
	);
}
