import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import ColorPaletteGenerator from "@/components/tools/generators/ColorPaletteGenerator";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Color Palette Generator",
	description: "Build a color palette from one HEX code: analogous, opposite, split, triadic, tetradic or nine shades. Copy it as CSS, SCSS, Tailwind 4 or JSON.",
	route: "/color-palette-generator",
	category: "generators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/color-palette-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<ColorPaletteGenerator />
		</ToolLayout>
	);
}
