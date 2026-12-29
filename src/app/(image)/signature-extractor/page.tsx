import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Signature Extractor",
	description: "Photograph your signature and get the ink alone as a transparent PNG. Works on grey, shaded phone photos, and keeps or changes the pen colour.",
	route: "/signature-extractor",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/signature-extractor");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="signature-extractor" />
		</ToolLayout>
	);
}
