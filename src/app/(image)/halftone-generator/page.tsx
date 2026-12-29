import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Halftone Generator",
	description: "Comic-style dot screens. Free Halftone Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/halftone-generator",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/halftone-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="halftone-generator" />
		</ToolLayout>
	);
}
