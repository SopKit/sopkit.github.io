import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import PhotoCompressor50kb from "@/components/tools/exam/PhotoCompressor50kb";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Photo Compressor Under 50KB",
	description: "Private Photo Compressor Under 50KB: privately compress exam documents entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/photo-compressor-under-50kb",
	category: "exam-tools",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/photo-compressor-under-50kb");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PhotoCompressor50kb />
		</ToolLayout>
	);
}
