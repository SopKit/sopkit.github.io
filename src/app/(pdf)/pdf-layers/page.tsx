import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Show or Hide PDF Layers",
	description: "See the layers of a PDF plan, map or leaflet and choose which ones show when it opens. Hidden layers stay in the file and can be switched on again.",
	route: "/pdf-layers",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-layers");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-layers" />
		</ToolLayout>
	);
}
