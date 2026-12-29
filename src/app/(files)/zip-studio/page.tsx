import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "ZIP Extractor",
	description: "Browse a ZIP and extract selected files. Free ZIP Extractor on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/zip-studio",
	category: "files",
});

export default function ToolPage() {
	const tool = getToolByRoute("/zip-studio");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="zip-studio" />
		</ToolLayout>
	);
}
