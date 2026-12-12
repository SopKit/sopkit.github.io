import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Responsive Font Calculator",
	description: "Font size that scales with the viewport, as clamp(). Free Responsive Font Calculator on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/responsive-font-calculator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/responsive-font-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="responsive-font-calculator" />
		</ToolLayout>
	);
}
