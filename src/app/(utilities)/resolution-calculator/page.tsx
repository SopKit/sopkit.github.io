import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Resolution Calculator",
	description: "Megapixels, aspect ratio and pixel density. Free Resolution Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/resolution-calculator",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/resolution-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="resolution-calculator" />
		</ToolLayout>
	);
}
