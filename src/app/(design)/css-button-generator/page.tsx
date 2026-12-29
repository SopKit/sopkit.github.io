import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSS Button Generator",
	description: "Design a button with hover, pressed, focus and disabled states and copy plain CSS and HTML. Shows text contrast and the finished height in pixels.",
	route: "/css-button-generator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/css-button-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="css-button-generator" />
		</ToolLayout>
	);
}
