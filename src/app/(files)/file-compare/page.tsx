import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "File Compare",
	description: "Check whether two files are identical byte for byte. Shows the first difference, its offset and how many bytes differ. For text changes use a diff.",
	route: "/file-compare",
	category: "files",
});

export default function ToolPage() {
	const tool = getToolByRoute("/file-compare");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="file-compare" />
		</ToolLayout>
	);
}
