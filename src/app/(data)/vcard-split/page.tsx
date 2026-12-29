import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Split vCard Files",
	description: "Save each contact as its own VCF download. Free Split vCard Files on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/vcard-split",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/vcard-split");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="vcard-split" />
		</ToolLayout>
	);
}
