import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Browser Mockup",
	description: "Put a screenshot in a browser window. Free Browser Mockup on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/browser-mockup",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/browser-mockup");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="browser-mockup" />
		</ToolLayout>
	);
}
