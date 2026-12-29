import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Form Filler",
	description: "Inspect, fill or flatten AcroForm fields in a PDF. Free PDF Form Filler on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-form-filler",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-form-filler");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-form-filler" />
		</ToolLayout>
	);
}
