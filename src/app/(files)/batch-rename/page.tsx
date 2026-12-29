import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Batch Rename Files",
	description: "Rename many files with numbers, find and replace, or a prefix, and see each new name first. You get copies in a ZIP; originals stay unchanged.",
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
