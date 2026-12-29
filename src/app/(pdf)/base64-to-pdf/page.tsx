import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Base64 to PDF",
	description: "Decode a Base64 string or data URL to a PDF. Works with JSON, quotes and line breaks, opens the PDF to check it, and says what is wrong with a bad string.",
	route: "/base64-to-pdf",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/base64-to-pdf");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="base64-to-pdf" />
		</ToolLayout>
	);
}
