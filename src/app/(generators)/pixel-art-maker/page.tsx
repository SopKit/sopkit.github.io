import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import PixelArtMaker from "@/components/tools/generators/PixelArtMaker";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Pixel Art Maker",
	description: "Draw sprites and icons on a grid from 8x8 to 64x64 with pencil, fill, undo and keyboard control. Saves a sharp transparent PNG at 1x to 32x.",
	route: "/pixel-art-maker",
	category: "generators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/pixel-art-maker");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PixelArtMaker />
		</ToolLayout>
	);
}
