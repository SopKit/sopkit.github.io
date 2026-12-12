import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PIN Generator",
	description: "Random numeric PINs. Runs locally in your browser with most tools process on-device. Fast, free, and no signup needed.",
	route: "/pin-generator",
	category: "security",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pin-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pin-generator" />
		</ToolLayout>
	);
}
