import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Random String Generator",
	description: "Make random strings of 1 to 4,096 characters, up to 500 at once, from letters, digits, symbols or your own characters, with the strength in bits.",
	route: "/random-string",
	category: "security",
});

export default function ToolPage() {
	const tool = getToolByRoute("/random-string");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="random-string" />
		</ToolLayout>
	);
}
