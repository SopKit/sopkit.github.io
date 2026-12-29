import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "IP Range to CIDR",
	description: "The smallest set of CIDR blocks covering a range. Free IP Range to CIDR on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/ip-range-to-cidr",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/ip-range-to-cidr");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="ip-range-to-cidr" />
		</ToolLayout>
	);
}
