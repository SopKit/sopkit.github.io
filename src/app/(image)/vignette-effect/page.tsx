import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Vignette",
	description: "Darken the edges to focus attention. Free Vignette on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/vignette-effect",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/vignette-effect");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="vignette-effect" />
		</ToolLayout>
	);
}
