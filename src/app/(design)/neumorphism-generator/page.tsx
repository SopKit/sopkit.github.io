import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Neumorphism Generator",
	description: "Soft UI surfaces: flat, concave, convex, pressed. Free Neumorphism Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/neumorphism-generator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/neumorphism-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="neumorphism-generator" />
		</ToolLayout>
	);
}
