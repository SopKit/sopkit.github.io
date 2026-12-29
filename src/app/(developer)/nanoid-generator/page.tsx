import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Nano ID Generator",
	description: "Short, URL-safe random IDs with custom alphabets. Free Nano ID Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/nanoid-generator",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/nanoid-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="nanoid-generator" />
		</ToolLayout>
	);
}
