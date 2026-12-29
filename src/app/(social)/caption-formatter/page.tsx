import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Caption Formatter",
	description: "Instagram-safe line breaks and tidy hashtags. Free Caption Formatter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/caption-formatter",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/caption-formatter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="caption-formatter" />
		</ToolLayout>
	);
}
