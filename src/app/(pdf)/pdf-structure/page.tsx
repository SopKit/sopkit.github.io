import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Inspector",
	description: "See a PDF's version, fonts, colors, image resolution, protection, scripts and what makes it large. It reports only and does not validate PDF/A.",
	route: "/pdf-structure",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-structure");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-structure" />
		</ToolLayout>
	);
}
