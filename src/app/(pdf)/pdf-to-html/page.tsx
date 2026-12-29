import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF to HTML",
	description: "Convert the text layer into simple semantic HTML. Free PDF to HTML on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-to-html",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-to-html");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-to-html" />
		</ToolLayout>
	);
}
