import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "URL Normalizer",
	description: "Normalize absolute HTTP and HTTPS URLs with the browser URL parser. Free URL Normalizer on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/url-normalizer",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/url-normalizer");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="url-normalizer" />
		</ToolLayout>
	);
}
