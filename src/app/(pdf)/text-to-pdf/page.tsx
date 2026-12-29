import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Text to PDF",
	description: "Turn plain text or a .txt file into a PDF with real pages. Keeps tabs and indentation, sets font, paper and margins, and says how other scripts are handled.",
	route: "/text-to-pdf",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/text-to-pdf");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="text-to-pdf" />
		</ToolLayout>
	);
}
