import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Pattern Generator",
	description: "Dots, grids, stripes, waves, checks and geometric patterns. Free Pattern Generator on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/pattern-generator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pattern-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pattern-generator" />
		</ToolLayout>
	);
}
