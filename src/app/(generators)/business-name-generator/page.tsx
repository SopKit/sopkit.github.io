import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BusinessNameGenerator from "@/components/tools/generators/BusinessNameGenerator";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Business Name Generator",
	description: "Get business name ideas from the word for what you sell, in four to six styles, with a letter limit and a shortlist. Built from word lists, no AI claims.",
	route: "/business-name-generator",
	category: "generators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/business-name-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BusinessNameGenerator />
		</ToolLayout>
	);
}
