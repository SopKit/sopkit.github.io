import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSS clamp() Calculator",
	description: "Get one clamp() line from a phone and a desktop font size. See the size at common screen widths and check that the text still passes the 200% zoom rule.",
	route: "/responsive-font-calculator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/responsive-font-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="responsive-font-calculator" />
		</ToolLayout>
	);
}
