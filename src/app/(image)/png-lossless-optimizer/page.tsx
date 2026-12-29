import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Lossless PNG Optimizer",
	description: "Shrink PNG files with OxiPNG without changing a pixel. A logo lost 54% and a screenshot 19% in our test. Keeps transparency, DPI and animation frames.",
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
