import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Version Checker",
	description: "PDF version, encryption, tagging and fast web view. Free PDF Version Checker on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-version",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-version");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-version" />
		</ToolLayout>
	);
}
