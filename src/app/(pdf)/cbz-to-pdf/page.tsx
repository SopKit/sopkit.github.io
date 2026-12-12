import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CBZ to PDF",
	description: "Put comic book archive images into a PDF in natural filename order. Free CBZ to PDF on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/cbz-to-pdf",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/cbz-to-pdf");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="cbz-to-pdf" />
		</ToolLayout>
	);
}
