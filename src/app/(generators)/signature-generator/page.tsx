import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import SignatureGenerator from "@/components/tools/generators/SignatureGenerator";

export const metadata = generateToolMetadata({
	name: "Signature Generator",
	description: "Draw a signature with a mouse, pen or finger, or type your name in a script font from your device, then download it as PNG, JPG or SVG.",
	route: "/signature-generator",
	category: "generators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/signature-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<SignatureGenerator />
		</ToolLayout>
	);
}
