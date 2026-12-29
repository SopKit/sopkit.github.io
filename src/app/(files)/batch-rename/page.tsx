import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Batch Rename",
	description: "Rename many files with patterns, then download as ZIP. Free Batch Rename on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/batch-rename",
	category: "files",
});

export default function ToolPage() {
	const tool = getToolByRoute("/batch-rename");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="batch-rename" />
		</ToolLayout>
	);
}
