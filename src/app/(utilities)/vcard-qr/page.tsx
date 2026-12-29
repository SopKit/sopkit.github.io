import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "vCard QR Code Generator",
	description: "Put your name, phone, email and company in a QR code that opens as a contact when scanned. See how each extra field makes the pattern finer.",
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
