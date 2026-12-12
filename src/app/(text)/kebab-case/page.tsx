import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "kebab-case",
	description: "Convert text to kebab-case. Runs locally in your browser with most tools process on-device. Fast, free, and no signup needed.",
	route: "/kebab-case",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/kebab-case");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="kebab-case" />
		</ToolLayout>
	);
}
