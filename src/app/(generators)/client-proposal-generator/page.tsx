import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Client Proposal Generator",
	description: "Privacy-friendly, browser-based client proposal generation. Runs in your browser with no signup and no data selling. No AI training on your data. Free to use.",
	route: "/client-proposal-generator",
	category: "generators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/client-proposal-generator");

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
