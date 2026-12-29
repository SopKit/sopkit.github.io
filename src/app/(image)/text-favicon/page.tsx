import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Letter / Emoji Favicon",
	description: "A favicon from a letter, initials or an emoji. Free Letter / Emoji Favicon on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/text-favicon",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/text-favicon");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="text-favicon" />
		</ToolLayout>
	);
}
