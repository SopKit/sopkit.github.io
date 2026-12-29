import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Resize PDF Pages",
	description: "Change PDF pages to A4, Letter, A5, A3 or Legal. Content is scaled to fit, never cut or stretched, and links keep working. Form fields become fixed.",
	route: "/pdf-resize",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-resize");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-resize" />
		</ToolLayout>
	);
}
