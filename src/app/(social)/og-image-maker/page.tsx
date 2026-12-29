import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Open Graph Image (1200×630)",
	description: "Link-preview images for websites and blogs. Free Open Graph Image (1200×630) on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/og-image-maker",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/og-image-maker");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="og-image-maker" />
		</ToolLayout>
	);
}
