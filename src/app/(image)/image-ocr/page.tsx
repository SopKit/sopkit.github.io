import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Image to Text (OCR)",
	description: "Copy text out of photos, scans and screenshots. Reads print in Hindi, English, Tamil, Bengali and 12 more languages in your browser. No upload.",
	route: "/image-ocr",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-ocr");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-ocr" />
		</ToolLayout>
	);
}
