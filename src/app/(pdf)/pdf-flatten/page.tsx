import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Flatten PDF Form",
	description: "Turn filled-in form fields into fixed page content. Free Flatten PDF Form on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-flatten",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-flatten");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-flatten" />
		</ToolLayout>
	);
}
