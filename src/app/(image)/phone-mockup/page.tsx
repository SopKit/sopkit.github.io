import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Phone Mockup Generator",
	description: "Put an app or website screenshot in a phone frame that fits its shape. Black or silver, optional camera cut-out, transparent background, sharp PNG.",
	route: "/phone-mockup",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/phone-mockup");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="phone-mockup" />
		</ToolLayout>
	);
}
