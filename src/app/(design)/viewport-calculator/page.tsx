import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Viewport Unit Calculator",
	description: "vw, vh, vmin and vmax to pixels. Free Viewport Unit Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/viewport-calculator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/viewport-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="viewport-calculator" />
		</ToolLayout>
	);
}
