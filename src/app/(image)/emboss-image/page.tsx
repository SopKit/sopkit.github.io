import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Emboss Effect",
	description: "Raised relief look. Runs locally in your browser with most tools process on-device. Fast, free, and no signup needed.",
	route: "/emboss-image",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/emboss-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="emboss-image" />
		</ToolLayout>
	);
}
