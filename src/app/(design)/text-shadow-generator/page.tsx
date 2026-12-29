import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Text Shadow Generator",
	description: "Stack text shadows for soft, hard, neon, outline or 3D letters and copy the CSS. Checks whether the letters can be read without the shadow.",
	route: "/text-shadow-generator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/text-shadow-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="text-shadow-generator" />
		</ToolLayout>
	);
}
