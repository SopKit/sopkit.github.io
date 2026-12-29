import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import SignatureResizer from "@/components/tools/exam/SignatureResizer";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Signature Resizer Under 20KB",
	description: "Turn a photo of your signature into a white-background JPG under 20 KB. Starts at 350 × 150 pixels, with tabs for the SSC and IBPS range of 10 to 20 KB.",
	route: "/signature-resizer-under-20kb",
	category: "exam-tools",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/signature-resizer-under-20kb");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<SignatureResizer />
		</ToolLayout>
	);
}
