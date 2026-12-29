import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Image Palette Reducer",
	description: "Reduce an image to 2 to 256 colors and get an indexed PNG plus hex codes with their share. A 173 KB screenshot fell to 55 KB with 16 colors in our test.",
	route: "/image-palette-reducer",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-palette-reducer");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-palette-reducer" />
		</ToolLayout>
	);
}
