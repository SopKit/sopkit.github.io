import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Normalize Audio",
	description: "Raise the level so the loudest peak hits a target. Free Normalize Audio on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/normalize-audio",
	category: "audio",
});

export default function ToolPage() {
	const tool = getToolByRoute("/normalize-audio");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="normalize-audio" />
		</ToolLayout>
	);
}
