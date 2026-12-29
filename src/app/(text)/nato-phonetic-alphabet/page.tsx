import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import NatoPhoneticAlphabet from "@/components/tools/text/NatoPhoneticAlphabet";

export const metadata = generateToolMetadata({
	name: "NATO Phonetic Alphabet",
	description: "Turn any name, code or booking reference into Alfa, Bravo, Charlie spelling, hear it read aloud, and convert code words back to letters.",
	route: "/nato-phonetic-alphabet",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/nato-phonetic-alphabet");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<NatoPhoneticAlphabet />
		</ToolLayout>
	);
}
