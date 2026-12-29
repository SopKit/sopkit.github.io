import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import CaesarCipher from "@/components/tools/text/CaesarCipher";

export const metadata = generateToolMetadata({
	name: "Caesar Cipher",
	description: "Shift letters by any amount to encode or decode text, or try all 25 shifts at once and let letter frequency suggest the likely answer.",
	route: "/caesar-cipher",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/caesar-cipher");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<CaesarCipher />
		</ToolLayout>
	);
}
