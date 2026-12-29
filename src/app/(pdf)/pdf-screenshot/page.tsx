import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Screenshot",
	description: "Drag a frame over part of a PDF page and save it as a sharp PNG at 144 to 600 DPI, or copy it. One page at a time; the text becomes a picture.",
	route: "/pdf-screenshot",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-screenshot");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-screenshot" />
		</ToolLayout>
	);
}
