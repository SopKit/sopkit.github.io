import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "vCard to CSV",
	description: "Extract contact names, email, phone and notes from VCF. Free vCard to CSV on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/vcard-to-csv",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/vcard-to-csv");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="vcard-to-csv" />
		</ToolLayout>
	);
}
