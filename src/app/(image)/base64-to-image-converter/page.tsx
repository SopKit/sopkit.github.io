import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import Base64ToImageTool from "@/components/tools/image/Base64ToImageTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Base64 to Image Converter",
	description: "Paste Base64, a data URI, an img tag or CSS and see the picture. The real format is read from the bytes, and cut-off strings are pointed out.",
	route: "/base64-to-image-converter",
	category: "image",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/base64-to-image-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<Base64ToImageTool />
		</ToolLayout>
	);
}
