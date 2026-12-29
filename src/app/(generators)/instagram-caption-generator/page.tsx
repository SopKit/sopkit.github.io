import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import InstagramCaptionGeneratorTool from "@/components/tools/generators/InstagramCaptionGeneratorTool";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Instagram Caption Generator",
	description: "Write Instagram captions from your own details: what the photo shows and what it hides. Eleven layouts, five hashtags at most, no AI.",
	route: "/instagram-caption-generator",
	category: "generators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/instagram-caption-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<>
			<ToolLayout breadcrumbs={[]} tool={tool} showHireMe={true}>
				<InstagramCaptionGeneratorTool />
			</ToolLayout>
		</>
	);
}
