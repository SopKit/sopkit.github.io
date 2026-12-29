import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "File Inspector",
	description: "Type, signature, metadata and hex for any file. Free File Inspector on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/file-inspector",
	category: "files",
});

export default function ToolPage() {
	const tool = getToolByRoute("/file-inspector");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="file-inspector" />
		</ToolLayout>
	);
}
