import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import GamepadTester from "@/components/tools/device/GamepadTester";

export const metadata = generateToolMetadata({
	name: "Gamepad Tester",
	description: "See every button, trigger and stick value from a connected controller in real time, measure stick drift and fire a vibration test.",
	route: "/gamepad-tester",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/gamepad-tester");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<GamepadTester />
		</ToolLayout>
	);
}
