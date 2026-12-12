import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Lossless PNG Optimizer",
	description: "Optimize PNG compression with OxiPNG while retaining pixel values. Free Lossless PNG Optimizer on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/png-lossless-optimizer",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/png-lossless-optimizer");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="png-lossless-optimizer" />
		</ToolLayout>
	);
}
