import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Product Description Generator",
	description: "Privacy-friendly, browser-based product description generation. Runs in your browser with no signup and no data selling. No AI training on your data. Free to use.",
	route: "/product-description-generator",
	category: "generators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/product-description-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<>
			<ToolLayout breadcrumbs={[]} tool={tool} showHireMe={true}>
				<IntentToolDispatcher toolId={tool.id} />
			</ToolLayout>
		</>
	);
}
