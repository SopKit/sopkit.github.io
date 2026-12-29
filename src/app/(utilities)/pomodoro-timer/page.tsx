import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import PomodoroTimer from "@/components/tools/utilities/PomodoroTimer";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Pomodoro Timer",
	description: "Pomodoro timer with 25 minute focus sessions, short and long breaks you can change, a beep you can test, and today's focus minutes. Survives a reload.",
	route: "/pomodoro-timer",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/pomodoro-timer");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PomodoroTimer />
		</ToolLayout>
	);
}
