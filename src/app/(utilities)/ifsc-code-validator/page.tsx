import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { IfscValidator } from "@/components/tools/calculators/NewHeroTools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "IFSC Code Validator",
	description: "Check whether an IFSC code follows the 11-character bank and branch format before making a NEFT, RTGS or IMPS transfer. Free, runs in your browser.",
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
