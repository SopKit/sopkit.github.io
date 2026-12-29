import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { UpiValidator } from "@/components/tools/calculators/NewHeroTools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "UPI ID Validator & Pay Link",
	description: "Check the format of a UPI ID and make a payment link or QR code with name, amount and note. It checks the pattern only, not whether the ID exists.",
	route: "/upi-id-validator",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/upi-id-validator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<UpiValidator />
		</ToolLayout>
	);
}
