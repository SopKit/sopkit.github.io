import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSS Pattern Generator",
	description: "Patterns you can copy as pure CSS backgrounds. Free CSS Pattern Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/css-pattern-generator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/css-pattern-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="css-pattern-generator" />
		</ToolLayout>
	);
}
