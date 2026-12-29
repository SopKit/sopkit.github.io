import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "White / Pink / Brown Noise",
	description: "Noise for focus, sleep or acoustic testing. Free White / Pink / Brown Noise on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/noise-generator",
	category: "audio",
});

export default function ToolPage() {
	const tool = getToolByRoute("/noise-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="noise-generator" />
		</ToolLayout>
	);
}
