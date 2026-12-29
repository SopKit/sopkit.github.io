import { notFound } from "next/navigation";
import MetaTagChecker from "@/components/tools/seo/MetaTagChecker";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Meta Tag Checker",
	description: "Enter a URL to read its title, meta description, canonical, robots, Open Graph tags, heading counts and image alt coverage. Does not check Google rankings.",
	route: "/meta-tag-checker",
	category: "seo",
});

export default function ToolPage() {
	const tool = getToolByRoute("/meta-tag-checker");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<MetaTagChecker />
		</ToolLayout>
	);
}
