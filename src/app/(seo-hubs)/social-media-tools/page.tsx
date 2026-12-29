import { constructPageMetadata } from "@/seo/metadata";
import type { Metadata } from "next";
import HubPage from "@/components/seo/HubPage";
import { pickTools } from "../pick-tools";

export const metadata: Metadata = constructPageMetadata({
	title: "Social Media Tools: Captions, Hashtags, Sizes | SopKit",
	description: "Fill in caption, bio and hashtag patterns, count characters for each platform, keep line breaks, and make posts and banners in the right pixel size.",
	pathname: "/social-media-tools",
});

const groups = [
	{
		heading: "Words",
		blurb: "Starting points to edit. A caption anybody could have posted is not worth posting.",
		tools: pickTools(["instagram-caption-generator", "bio-generator", "linkedin-headline-generator", "hashtag-generator", "social-character-counter", "line-break-formatter", "thread-splitter", "cursive-text-generator"]),
	},
	{
		heading: "Pictures",
		blurb: "Each page opens in a size the app shows without cropping, with the covered areas marked where there are any.",
		tools: pickTools(["instagram-post-image", "instagram-story-image", "x-post-image", "x-header-image", "linkedin-post-image", "linkedin-banner-image", "social-image-resizer", "profile-picture-maker"]),
	},
	{
		heading: "YouTube",
		blurb: "Titles, thumbnails and the channel banner.",
		tools: pickTools(["youtube-thumbnail-image", "youtube-banner-image", "youtube-title-length-checker", "youtube-title-generator", "youtube-timestamp-link-generator"]),
	},
	{
		heading: "How a shared link looks",
		blurb: "Tags for your own website.",
		tools: pickTools(["open-graph-generator", "twitter-card-generator", "social-meta-validator"]),
	},
];

export default function SocialMediaToolsHub() {
	return (
		<HubPage
			title="Social Media Tools"
			description="Caption and bio patterns, hashtags, character limits and picture sizes for Instagram, X, LinkedIn and YouTube. The text comes from fixed patterns, not from an AI model."
			route="/social-media-tools"
			tools={groups.flatMap((group) => group.tools)}
			groups={groups}
			badge="Social media tools"
			guideTitle="Small things that make a post easier to read"
			guidePoints={[
				"Put the point in the first line. Most apps cut a caption after one or two lines and hide the rest behind \"more\".",
				"A few hashtags that describe the post are enough. Long blocks of popular tags say nothing about it.",
				"Letters in fancy fonts are special characters. Screen readers spell them out or skip them, so keep names, dates and links in normal text.",
				"Keep faces and text away from the edges of a story or a banner, where the app places its own buttons.",
			]}
			faqs={[
				{ question: "Do these generators use AI?", answer: "No. The caption, bio, hashtag and title pages fill your words into fixed patterns. That makes them quick and predictable, and the result needs your own editing." },
				{ question: "Can these tools post for me?", answer: "No. You copy the text or download the picture and post it yourself. No page here asks for your social media password." },
				{ question: "Why do my line breaks disappear?", answer: "Some apps remove empty lines when you paste. The Instagram Line Break Generator puts an invisible character in them so that they stay." },
			]}
		/>
	);
}
