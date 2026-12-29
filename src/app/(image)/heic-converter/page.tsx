import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "HEIC Converter",
	description: "Convert HEIC or HEIF images to JPEG, PNG or WebP. Free HEIC Converter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/heic-converter",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/heic-converter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="heic-converter" />
		</ToolLayout>
	);
}
