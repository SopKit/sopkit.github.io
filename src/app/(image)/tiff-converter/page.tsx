import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "TIFF Converter",
	description: "Convert a selected TIFF page to PNG, JPEG or WebP. Free TIFF Converter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/tiff-converter",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/tiff-converter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="tiff-converter" />
		</ToolLayout>
	);
}
