import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Adjust PDF Page Colors",
	description: "Render PDF pages in grayscale, inverted color, or adjusted brightness and contrast. Runs locally in your browser with most tools process on-device.",
	route: "/pdf-color-adjust",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-color-adjust");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-color-adjust" />
		</ToolLayout>
	);
}
