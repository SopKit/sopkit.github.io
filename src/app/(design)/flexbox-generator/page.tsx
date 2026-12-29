import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSS Flexbox Generator",
	description: "Preview and generate CSS for a flex layout. Free CSS Flexbox Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/flexbox-generator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/flexbox-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="flexbox-generator" />
		</ToolLayout>
	);
}
