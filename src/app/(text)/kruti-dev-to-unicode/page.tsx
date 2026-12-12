import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import KrutiDevConverter from "@/components/tools/text/KrutiDevConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Kruti Dev to Unicode Converter",
	description: "Private Kruti Dev to Unicode Converter: privately convert text content entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/kruti-dev-to-unicode",
	category: "text",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/kruti-dev-to-unicode");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<KrutiDevConverter />
		</ToolLayout>
	);
}
