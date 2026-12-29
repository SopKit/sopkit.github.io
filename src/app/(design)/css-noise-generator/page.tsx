import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSS Noise Generator",
	description: "Make a seamless grain or marble texture as about 400 characters of CSS, no image file. Explains why a small tile is fast and a full-page filter is slow.",
	route: "/css-noise-generator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/css-noise-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="css-noise-generator" />
		</ToolLayout>
	);
}
