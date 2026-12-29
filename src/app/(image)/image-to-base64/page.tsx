import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Image to Base64 Converter",
	description: "Encode a PNG, JPG, SVG or WebP as Base64 and copy it as a data URI, plain text, an img tag or CSS. See how much bigger the text is than the file.",
	route: "/image-to-base64",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-to-base64");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId={tool.id} />
		</ToolLayout>
	);
}
