import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import UrlCodecTool from "@/components/tools/built-ins/UrlCodecTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "URL Encode",
	description: "Percent-encode text or a whole address. Choose encodeURIComponent, encodeURI or form data, with spaces as %20 or +, and keep codes that are already there.",
	route: "/url-encode",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/url-encode");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<UrlCodecTool mode="enc" />
		</ToolLayout>
	);
}
