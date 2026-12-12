import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Signature Extractor",
	description: "Lift a handwritten signature off paper as a transparent PNG. Free Signature Extractor on SopKit — Runs locally in your browser with most tools process on-device.",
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
