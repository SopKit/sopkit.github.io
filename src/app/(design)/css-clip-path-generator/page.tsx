import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSS Clip Path Generator",
	description: "Generate polygon, circle, ellipse or inset clip paths. Free CSS Clip Path Generator on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/css-clip-path-generator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/css-clip-path-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="css-clip-path-generator" />
		</ToolLayout>
	);
}
