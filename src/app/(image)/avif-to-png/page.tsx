import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "AVIF to PNG",
	description: "Convert AVIF images to PNG, one or many. Free AVIF to PNG on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/avif-to-png",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/avif-to-png");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="avif-to-png" />
		</ToolLayout>
	);
}
