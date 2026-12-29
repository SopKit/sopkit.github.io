import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Blur & Redact",
	description: "Black out, pixelate or blur faces, names and numbers in a photo. The pixels are replaced, and location data and hidden previews are left out.",
	route: "/image-redact",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-redact");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-redact" />
		</ToolLayout>
	);
}
