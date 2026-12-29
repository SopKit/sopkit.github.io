import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Color Checker: RGB or CMYK",
	description: "Check whether a PDF is RGB, CMYK, gray or mixed, page by page, with spot color names and image resolution. It reports colors and converts nothing.",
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
