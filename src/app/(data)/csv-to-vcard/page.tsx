import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSV to vCard",
	description: "Build a VCF contact file from named CSV fields. Free CSV to vCard on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/csv-to-vcard",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/csv-to-vcard");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="csv-to-vcard" />
		</ToolLayout>
	);
}
