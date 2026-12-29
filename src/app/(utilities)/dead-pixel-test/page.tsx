import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import DeadPixelTest from "@/components/tools/device/DeadPixelTest";

export const metadata = generateToolMetadata({
	name: "Dead Pixel Test",
	description: "Fill the whole screen with solid colours to find dead, stuck or hot pixels, backlight bleed and uneven patches.",
	route: "/dead-pixel-test",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/dead-pixel-test");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<DeadPixelTest />
		</ToolLayout>
	);
}
