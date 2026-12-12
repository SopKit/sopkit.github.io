import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "MAC Address Parser",
	description: "Normalize MAC addresses and inspect assignment and group flags. Free MAC Address Parser on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/mac-address-parser",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/mac-address-parser");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="mac-address-parser" />
		</ToolLayout>
	);
}
