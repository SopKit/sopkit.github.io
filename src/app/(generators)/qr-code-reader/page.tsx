import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import QrReaderPremium from "@/components/tools/utilities/QrReaderPremium";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "QR Code Reader",
	description: "Privacy-friendly, browser-based qr code reading. Runs in your browser with no signup and no data selling. No AI training on your data. Free to use.",
	route: "/qr-code-reader",
	category: "generators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/qr-code-reader");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<QrReaderPremium />
		</ToolLayout>
	);
}
