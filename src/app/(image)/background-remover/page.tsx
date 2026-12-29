import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BackgroundRemoverTool from "@/components/tools/image/BackgroundRemoverTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Background Remover",
	description: "Remove a plain backdrop or cut out a person, and save a transparent PNG. The AI model for people is a 3.6 MB download and runs on your device.",
	route: "/background-remover",
	category: "image",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/background-remover");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BackgroundRemoverTool />
		</ToolLayout>
	);
}
