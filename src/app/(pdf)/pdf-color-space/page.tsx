import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Color Space Inspector",
	description: "Image color spaces (RGB, CMYK, gray) and annotation types. Free PDF Color Space Inspector on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/pdf-color-space",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-color-space");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-color-space" />
		</ToolLayout>
	);
}
