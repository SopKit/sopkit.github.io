import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Laptop Mockup Generator",
	description: "Show a website screenshot on a laptop. Keeps your picture at full size, crops long pages to the first screen, silver or dark gray, transparent PNG.",
	route: "/laptop-mockup",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/laptop-mockup");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="laptop-mockup" />
		</ToolLayout>
	);
}
