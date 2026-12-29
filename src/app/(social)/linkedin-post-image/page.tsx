import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "LinkedIn Post (1200×627)",
	description: "Feed images and article covers. Free LinkedIn Post (1200×627) on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/linkedin-post-image",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/linkedin-post-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="linkedin-post-image" />
		</ToolLayout>
	);
}
