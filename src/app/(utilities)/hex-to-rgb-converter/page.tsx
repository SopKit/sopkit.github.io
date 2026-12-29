import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import RgbHexConverter from "@/components/tools/built-ins/RgbHexConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "HEX to RGB Converter",
	description: "Convert a HEX color code to RGB and see the sum for each pair. Reads 3, 4, 6 and 8 digit codes, including opacity, and copies rgb(), HSL or percent.",
	route: "/hex-to-rgb-converter",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/hex-to-rgb-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<RgbHexConverter mode="hex2rgb" />
		</ToolLayout>
	);
}
