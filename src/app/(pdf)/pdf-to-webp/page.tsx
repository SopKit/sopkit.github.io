import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF to WebP",
	description: "Convert PDF pages to small WebP pictures for websites. Set quality and DPI, keep a transparent background and see the pixel size and file size at once.",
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
