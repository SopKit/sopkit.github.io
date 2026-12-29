import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF to WebP",
	description: "Render pages as WebP images (where the browser supports it). Free PDF to WebP on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-to-webp",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-to-webp");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-to-webp" />
		</ToolLayout>
	);
}
