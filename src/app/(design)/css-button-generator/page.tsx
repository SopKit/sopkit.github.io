import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSS Button Generator",
	description: "Solid, outline, soft and neo-brutal buttons with hover states. Free CSS Button Generator on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/css-button-generator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/css-button-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="css-button-generator" />
		</ToolLayout>
	);
}
