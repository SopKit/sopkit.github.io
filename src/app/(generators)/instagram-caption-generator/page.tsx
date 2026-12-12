import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Instagram Caption Generator",
	description: "Privacy-friendly, browser-based instagram caption generation. Run secure local processing in your browser with local-first processing for most tools and no data selling. No AI training on your data. Fast, safe, and free forever.",
	route: "/instagram-caption-generator",
	category: "generators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/instagram-caption-generator");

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
