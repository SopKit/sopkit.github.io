import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Contrast Checker",
	description: "Check the WCAG contrast ratio of two colors for AA and AAA, for normal text, large text and icons. If it fails, get the nearest color that passes.",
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
