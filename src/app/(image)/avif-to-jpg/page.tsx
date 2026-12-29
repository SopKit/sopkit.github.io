import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "AVIF to JPG",
	description: "Convert AVIF images to JPG, one or many. Free AVIF to JPG on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/avif-to-jpg",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/avif-to-jpg");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="avif-to-jpg" />
		</ToolLayout>
	);
}
