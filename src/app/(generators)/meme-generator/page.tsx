import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import MemeGenerator from "@/components/tools/generators/MemeGenerator";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Meme Generator",
	description: "Caption your own photo with classic outlined text or a white bar on top. Keeps the picture's shape and size, wraps long lines, adds no watermark.",
	route: "/meme-generator",
	category: "generators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/meme-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<MemeGenerator />
		</ToolLayout>
	);
}
