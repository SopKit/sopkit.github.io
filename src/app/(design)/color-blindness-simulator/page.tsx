import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Color Blindness Simulator",
	description: "See images and palettes as people with color vision deficiencies do. Free Color Blindness Simulator on SopKit. Runs locally in your browser, no signup.",
	route: "/color-blindness-simulator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/color-blindness-simulator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="color-blindness-simulator" />
		</ToolLayout>
	);
}
