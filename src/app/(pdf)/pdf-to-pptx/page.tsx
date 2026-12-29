import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF to PowerPoint",
	description: "Put each PDF page on its own PowerPoint slide as a sharp picture. Text goes into the speaker notes; the words on the slide itself cannot be edited.",
	route: "/pdf-to-pptx",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-to-pptx");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-to-pptx" />
		</ToolLayout>
	);
}
