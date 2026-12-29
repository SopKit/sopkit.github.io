import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Instagram Bio Generator",
	description: "Privacy-friendly, browser-based instagram bio generation. Runs in your browser with no signup and no data selling. No AI training on your data. Free to use.",
	route: "/instagram-bio-generator",
	category: "generators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/instagram-bio-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<>
			<ToolLayout breadcrumbs={[]} tool={tool} showHireMe={true}>
				<IntentToolDispatcher toolId={tool.id} />
			</ToolLayout>
		</>
	);
}
