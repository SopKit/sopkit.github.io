import { getAllToolsByCategory } from "@/lib/tools";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { generateToolMetadata } from "@/lib/seo";
import CollectionPageJsonLd from "@/components/seo/CollectionPageJsonLd";

export const metadata = generateToolMetadata({
	name: "Audio Tools",
	description: "Private Audio Tools: privately convert audio files entirely in your browser. browser-based sandbox — most tools process on-device, no AI training on your files. Unlike tools that sell your data, most SopKit tools process on-device. Free, instant, and secure.",
	route: "/audio-tools",
	category: "audio",
});

export default function AudioHub() {
	const tools = getAllToolsByCategory("audio");

	return (
		<>
			<CollectionPageJsonLd groupKey="audio" name="Online Audio Tools" description="Collection of free audio utilities including Text to Speech." />
			<HubPage
				title="Audio Tools — Join, Equalize and Text to Speech"
				description="Browser-based audio helpers: join clips, adjust an equalizer, tune a guitar and turn text into speech."
				route="/audio-tools"
				tools={tools}
				badge="Audio tools"
				includeSiteSchema={false}
				includeItemList={false}
				inLayoutMain
			>
				<HubProse title="About the audio tools">
					<HubParagraph>
						The audio tools use the Web Audio API in your browser. Joining clips and adjusting the equalizer happen on your device, so the audio files are not uploaded.
					</HubParagraph>
					<HubParagraph>
						Large or long recordings are limited by your device&apos;s memory, and a desktop browser handles them faster than a phone. Each tool page lists the formats it accepts and what it exports.
					</HubParagraph>
				</HubProse>
			</HubPage>
		</>
	);
}
