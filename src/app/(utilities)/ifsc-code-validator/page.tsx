import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { IfscValidator } from "@/components/tools/calculators/NewHeroTools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "IFSC Code Validator",
	description: "Check whether an IFSC has the right format: bank letters, the fixed zero and the branch part. Names larger and merged banks. No branch look-up.",
	route: "/ifsc-code-validator",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/ifsc-code-validator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IfscValidator />
		</ToolLayout>
	);
}
