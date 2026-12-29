import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Batch Compressor",
	description: "Compress a whole folder of images. Free Batch Compressor on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/batch-compress",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/batch-compress");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="batch-compress" />
		</ToolLayout>
	);
}
