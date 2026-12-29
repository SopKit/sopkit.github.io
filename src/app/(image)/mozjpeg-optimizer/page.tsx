import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "MozJPEG Optimizer",
	description: "Encode photos with MozJPEG in your browser. One photo came out about 12% lighter than from a standard encoder at the same error. Several files at once.",
	route: "/mozjpeg-optimizer",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/mozjpeg-optimizer");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="mozjpeg-optimizer" />
		</ToolLayout>
	);
}
