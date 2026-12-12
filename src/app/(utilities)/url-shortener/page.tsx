import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import URLShortenerTool from "@/components/tools/utilities/URLShortenerTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "UTM Link & QR Builder",
	description: "Build campaign links with UTM parameters and a QR code, entirely in your browser. SopKit does not host redirect links, so this tool does not shorten URLs or track clicks.",
	route: "/url-shortener",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/url-shortener");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<URLShortenerTool />
		</ToolLayout>
	);
}
