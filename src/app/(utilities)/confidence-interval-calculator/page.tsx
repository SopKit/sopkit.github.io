import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BuiltInCalculators from "@/components/tools/built-ins/BuiltInCalculators";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Confidence Interval Calculator",
	description: "Private Confidence Interval Calculator: privately calculate web data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/confidence-interval-calculator",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/confidence-interval-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BuiltInCalculators kind="confidence-interval-calculator" />
		</ToolLayout>
	);
}
