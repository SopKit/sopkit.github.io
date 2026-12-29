import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSS Flexbox Generator",
	description: "Try flex-direction, justify-content, align-items, wrap and gap on boxes of different sizes, then copy the CSS. Shows why vertical centring needs a height.",
	route: "/flexbox-generator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/flexbox-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="flexbox-generator" />
		</ToolLayout>
	);
}
