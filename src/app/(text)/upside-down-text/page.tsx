import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Upside Down Text",
	description: "Flip text upside down (ʇxǝʇ uʍop ǝpısdn). Free Upside Down Text on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/upside-down-text",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/upside-down-text");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="upside-down-text" />
		</ToolLayout>
	);
}
