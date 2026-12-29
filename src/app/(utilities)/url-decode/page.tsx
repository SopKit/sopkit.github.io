import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import UrlCodecTool from "@/components/tools/built-ins/UrlCodecTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "URL Decode",
	description: "Decode %20, %3A and other codes in a link to plain text. Broken % signs do not stop it, double encoding is pointed out and parameters are listed.",
	route: "/url-decode",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/url-decode");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<UrlCodecTool mode="dec" />
		</ToolLayout>
	);
}
