import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "LinkedIn Banner (1584×396)",
	description: "Profile background banner. Free LinkedIn Banner (1584×396) on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/linkedin-banner-image",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/linkedin-banner-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="linkedin-banner-image" />
		</ToolLayout>
	);
}
