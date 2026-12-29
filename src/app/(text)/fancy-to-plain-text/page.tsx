import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Fancy Text to Plain Text",
	description: "Turn Unicode-styled text back into normal letters. Free Fancy Text to Plain Text on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/fancy-to-plain-text",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/fancy-to-plain-text");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="fancy-to-plain-text" />
		</ToolLayout>
	);
}
