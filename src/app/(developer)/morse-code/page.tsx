import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Morse Code Translator",
	description: "Text ⇄ Morse code. Runs locally in your browser with most tools process on-device. Fast, free, and no signup needed.",
	route: "/morse-code",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/morse-code");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="morse-code" />
		</ToolLayout>
	);
}
