import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Gamma Correction",
	description: "Brighten or darken midtones. Free Gamma Correction on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/gamma-correction",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/gamma-correction");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="gamma-correction" />
		</ToolLayout>
	);
}
