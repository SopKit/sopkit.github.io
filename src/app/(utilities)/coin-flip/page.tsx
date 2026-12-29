import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import CoinFlip from "@/components/tools/utilities/CoinFlip";

export const metadata = generateToolMetadata({
	name: "Coin Flip",
	description: "Flip one coin or many, see heads and tails totals, and get a fair result from your browser's cryptographic random source.",
	route: "/coin-flip",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/coin-flip");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<CoinFlip />
		</ToolLayout>
	);
}
