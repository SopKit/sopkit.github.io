import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Contact QR Code (vCard)",
	description: "A scannable business card. Free Contact QR Code (vCard) on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/vcard-qr",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/vcard-qr");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="vcard-qr" />
		</ToolLayout>
	);
}
