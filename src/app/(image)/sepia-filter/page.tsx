import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Sepia Filter",
	description: "Warm vintage brown tones. Free Sepia Filter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/sepia-filter",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/sepia-filter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="sepia-filter" />
		</ToolLayout>
	);
}
