import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import KrutiDevConverter from "@/components/tools/text/KrutiDevConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Hinglish to Hindi Converter",
	description: "Private Hinglish to Hindi Converter: privately convert text content entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/hinglish-to-hindi",
	category: "text",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/hinglish-to-hindi");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<KrutiDevConverter defaultMode="hinglish-to-hindi" />
		</ToolLayout>
	);
}
