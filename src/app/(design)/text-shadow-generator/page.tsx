import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Text Shadow Generator",
	description: "Layered, 3D and neo-brutal text shadows. Free Text Shadow Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/text-shadow-generator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/text-shadow-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="text-shadow-generator" />
		</ToolLayout>
	);
}
