import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Contact Sheet",
	description: "Lay out many images in a captioned grid. Free Contact Sheet on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/contact-sheet",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/contact-sheet");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="contact-sheet" />
		</ToolLayout>
	);
}
