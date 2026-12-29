import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "File Type Detector",
	description: "Identify a file by its first bytes and see if its extension is right. Knows about 100 formats, shows MIME type and SHA-256. Not a virus scanner.",
	route: "/file-type-detector",
	category: "files",
});

export default function ToolPage() {
	const tool = getToolByRoute("/file-type-detector");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="file-type-detector" />
		</ToolLayout>
	);
}
