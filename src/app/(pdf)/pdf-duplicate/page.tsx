import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Duplicate PDF Pages",
	description: "Duplicate one page, a range or the whole PDF up to 50 times. Put copies next to the original or as full sets at the end; the file hardly grows.",
	route: "/pdf-duplicate",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-duplicate");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-duplicate" />
		</ToolLayout>
	);
}
