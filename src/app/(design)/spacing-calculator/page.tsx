import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSS Spacing Scale Generator",
	description: "Turn a 4 or 8 pixel base step into a spacing scale: CSS custom properties in rem or px with growing, even or doubling steps, ready to paste.",
	route: "/spacing-calculator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/spacing-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="spacing-calculator" />
		</ToolLayout>
	);
}
