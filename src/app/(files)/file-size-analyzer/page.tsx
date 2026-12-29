import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "File Size Analyzer",
	description: "See what takes up space in a folder. Free File Size Analyzer on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/file-size-analyzer",
	category: "files",
});

export default function ToolPage() {
	const tool = getToolByRoute("/file-size-analyzer");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="file-size-analyzer" />
		</ToolLayout>
	);
}
