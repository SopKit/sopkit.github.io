import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Duplicate File Finder",
	description: "Find identical files by content, even with different names. Shows the groups and the wasted space; it cannot delete files or match edited photos.",
	route: "/duplicate-files",
	category: "files",
});

export default function ToolPage() {
	const tool = getToolByRoute("/duplicate-files");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="duplicate-files" />
		</ToolLayout>
	);
}
