import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "IP Address Converter",
	description: "IPv4 as integer, hex, binary and IPv4-mapped IPv6. Free IP Address Converter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/ip-converter",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/ip-converter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="ip-converter" />
		</ToolLayout>
	);
}
