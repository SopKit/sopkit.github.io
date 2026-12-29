import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Screenshot",
	description: "Capture a region of a page as a crisp PNG. Free PDF Screenshot on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-screenshot",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-screenshot");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-screenshot" />
		</ToolLayout>
	);
}
