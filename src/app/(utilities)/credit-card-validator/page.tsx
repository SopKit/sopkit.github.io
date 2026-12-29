import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import CreditCardValidatorTool from "@/components/tools/security/CreditCardValidatorTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Credit Card Validator",
	description: "Check a test card number with the Luhn rule while you build a payment form. It shows the network and the fitting digit, never whether a card exists.",
	route: "/credit-card-validator",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/credit-card-validator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<CreditCardValidatorTool />
		</ToolLayout>
	);
}
