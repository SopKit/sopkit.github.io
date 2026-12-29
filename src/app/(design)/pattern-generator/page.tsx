import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Pattern Generator",
	description: "Make dots, grids, stripes, checks, waves, honeycomb and more. Copy the pattern as CSS without an image file, or save it as SVG or PNG up to 4096 px.",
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
