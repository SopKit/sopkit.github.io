import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Base64 to PDF",
	description: "Decode Base64 text or a PDF data URL into a downloadable PDF. Free Base64 to PDF on SopKit. Runs locally in your browser, with no signup and nothing to install.",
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
