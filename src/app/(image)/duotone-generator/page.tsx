import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Duotone Generator",
	description: "Make a duotone image from any photo: choose a shadow and a highlight color by picker or hex code, adjust the contrast and save the same look for a whole set.",
	route: "/duotone-generator",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/duotone-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="duotone-generator" />
		</ToolLayout>
	);
}
