import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Cursive Text Generator",
	description: "𝒮𝒸𝓇𝒾𝓅𝓉 and cursive Unicode letters. Free Cursive Text Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/cursive-text-generator",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/cursive-text-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="cursive-text-generator" />
		</ToolLayout>
	);
}
