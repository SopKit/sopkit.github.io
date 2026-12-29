import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Social Character Counter",
	description: "Live limits for X, Instagram, LinkedIn, TikTok, YouTube, SEO and SMS. Free Social Character Counter on SopKit. Runs locally in your browser, no signup.",
	route: "/social-character-counter",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/social-character-counter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="social-character-counter" />
		</ToolLayout>
	);
}
