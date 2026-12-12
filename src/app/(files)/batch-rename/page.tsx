import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Batch Rename",
	description: "Rename many files with patterns, then download as ZIP. Free Batch Rename on SopKit — Runs locally in your browser with most tools process on-device.",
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
