import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Morse Code Translator",
	description: "Text ⇄ Morse code. Free Morse Code Translator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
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
