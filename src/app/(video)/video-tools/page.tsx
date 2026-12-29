import { getAllToolsByCategory } from "@/lib/tools";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { type HubGroupPlan, groupHubTools } from "@/components/seo/hub-groups";
import { generateToolMetadata } from "@/lib/seo";
import { getMonetizationDecision } from "@/data/monetization";
import CollectionPageJsonLd from "@/components/seo/CollectionPageJsonLd";

const DESCRIPTION =
	"Trim, join, rotate, compress and convert videos, turn a clip into a GIF, add subtitles or record your screen. Your video stays in the browser.";

export const metadata = generateToolMetadata({
	name: "Video Tools",
	description: DESCRIPTION,
	route: "/video-tools",
	category: "video",
});

const GROUPS: HubGroupPlan[] = [
	{
		heading: "Cut and join",
		blurb: "Keep the part you want, in the order you want.",
		routes: ["/video-trim", "/video-joiner", "/video-crop", "/video-rotate", "/video-speed", "/video-editor"],
	},
	{
		heading: "Size and format",
		blurb: "For an upload limit or a program that refuses the file.",
		routes: ["/video-compress", "/video-resize", "/video-converter", "/video-to-gif"],
	},
	{
		heading: "Sound and subtitles",
		blurb: "Silence a clip, give it another soundtrack or write the subtitles into the picture.",
		routes: ["/mute-video", "/video-replace-audio", "/video-burn-subtitles"],
	},
	{
		heading: "Record",
		blurb: "Your screen or your camera, saved to your device.",
		routes: ["/screen-recorder", "/webcam-recorder"],
	},
	{
		heading: "Look inside a video",
		blurb: "Read its details or save single pictures.",
		routes: ["/video-inspector", "/video-frames", "/video-thumbnails"],
	},
];

export default function VideoHub() {
	const tools = getAllToolsByCategory("video").filter((tool) => getMonetizationDecision({ slug: tool.id, category: tool.category }).indexable);

	return (
		<>
			<CollectionPageJsonLd groupKey="video" name="Video Tools" description={DESCRIPTION} />
			<HubPage
				title="Video Tools"
				description="Cut, resize, convert and record videos in the browser. Each tool does one job, and each page names the file types it reads and writes."
				route="/video-tools"
				tools={tools}
				groups={groupHubTools(tools, GROUPS, "More video tools")}
				badge="Video tools"
				includeSiteSchema={false}
				includeItemList={false}
				inLayoutMain
			>
				<HubProse title="How long it takes">
					<HubParagraph>
						Most of these tools play your video once and record it again, so a five-minute clip needs about five minutes.
						Keep the tab open and in front, because browsers slow down or stop the work in a hidden tab.
					</HubParagraph>
				</HubProse>
				<HubProse title="Save quality by doing less">
					<HubParagraph>
						Every new save costs a little detail. Trim first, so that the later steps have less to do, and crop or resize
						before you compress. If only the sound is wrong, mute or replace it and leave the picture alone.
					</HubParagraph>
				</HubProse>
				<HubProse title="When a desktop program is better">
					<HubParagraph>
						For a film of an hour or a file of several gigabytes, use HandBrake or Shotcut. Both are free, and they are not
						limited by the memory of a browser tab.
					</HubParagraph>
				</HubProse>
			</HubPage>
		</>
	);
}
