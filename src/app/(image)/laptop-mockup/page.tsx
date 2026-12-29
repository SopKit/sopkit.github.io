import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Laptop Mockup",
	description: "Screenshot on a laptop screen. Free Laptop Mockup on SopKit. Runs locally in your browser, with no signup and nothing to install.",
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
