import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Background Generator",
	description: "Wallpapers: mesh, gradients, noise and patterns at any size. Free Background Generator on SopKit. Runs locally in your browser, with no signup or install.",
	route: "/background-generator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/background-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="background-generator" />
		</ToolLayout>
	);
}
