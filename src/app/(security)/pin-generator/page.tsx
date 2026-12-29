import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PIN Generator",
	description: "Random PINs of 3 to 32 digits, single or as a list of up to 500. Leaves out 1234, 1111, years and other codes that thieves try first.",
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
