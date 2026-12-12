import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Restrict PDF Permissions",
	description: "Block copying, editing or printing without an open password. Free Restrict PDF Permissions on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/pdf-restrict",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-restrict");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-restrict" />
		</ToolLayout>
	);
}
