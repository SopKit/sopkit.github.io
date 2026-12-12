import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Amount in Words (Cheque Writer)",
	description: "Money amounts written out for cheques and invoices. Free Amount in Words (Cheque Writer) on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/amount-in-words",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/amount-in-words");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="amount-in-words" />
		</ToolLayout>
	);
}
