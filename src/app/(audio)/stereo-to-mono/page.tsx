import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Stereo ↔ Mono",
	description: "Mix to mono, duplicate to stereo, swap or extract channels. Free Stereo ↔ Mono on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/stereo-to-mono",
	category: "audio",
});

export default function ToolPage() {
	const tool = getToolByRoute("/stereo-to-mono");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="stereo-to-mono" />
		</ToolLayout>
	);
}
