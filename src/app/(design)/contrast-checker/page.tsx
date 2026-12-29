import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Contrast Checker",
	description: "WCAG 2 contrast ratio for text and UI. Free Contrast Checker on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/contrast-checker",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/contrast-checker");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="contrast-checker" />
		</ToolLayout>
	);
}
