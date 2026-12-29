import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Color Converter",
	description: "Convert any color between HEX, RGB, HSL, HWB, LAB, LCH, OKLAB, OKLCH, HSV and CMYK. Paste one value or a CSS name and copy the notation you need.",
	route: "/color-converter",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/color-converter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="color-converter" />
		</ToolLayout>
	);
}
