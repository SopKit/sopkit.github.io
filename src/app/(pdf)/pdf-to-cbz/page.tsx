import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF to CBZ",
	description: "Convert a PDF comic to CBZ for your tablet or e-reader. Choose JPEG or PNG, DPI and page range. Pages are named so that every reader keeps the order.",
	route: "/pdf-to-cbz",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-to-cbz");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-to-cbz" />
		</ToolLayout>
	);
}
