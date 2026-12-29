import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Mesh Gradient Generator",
	description: "Drag up to eight colour spots to make a mesh gradient. Copy it as short CSS or save a PNG or SVG wallpaper for desktop, 4K or phone, up to 4096 px.",
	route: "/mesh-gradient-generator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/mesh-gradient-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="mesh-gradient-generator" />
		</ToolLayout>
	);
}
