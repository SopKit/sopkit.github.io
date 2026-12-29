import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Random String Generator",
	description: "Random strings from any character set. Free Random String Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/random-string",
	category: "security",
});

export default function ToolPage() {
	const tool = getToolByRoute("/random-string");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="random-string" />
		</ToolLayout>
	);
}
