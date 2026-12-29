import CollectionPageJsonLd from "@/components/seo/CollectionPageJsonLd";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { type HubGroupPlan, groupHubTools } from "@/components/seo/hub-groups";
import { generateToolMetadata } from "@/lib/seo";
import { getAllToolsByCategory } from "@/lib/tools";

const DESCRIPTION =
	"Fill in a few details and get a draft to finish: leave letters, rent receipts, biodata, bios, business texts, names and pictures.";

export const metadata = generateToolMetadata({
	name: "Generators",
	description: DESCRIPTION,
	route: "/generators",
	category: "others",
});

const GROUPS: HubGroupPlan[] = [
	{
		heading: "Letters and papers",
		blurb: "Fill in the names and dates, read it through, print it.",
		routes: ["/leave-application-generator", "/resignation-letter-generator", "/rent-receipt-generator", "/bio-data-maker", "/signature-generator"],
	},
	{
		heading: "Small business",
		blurb: "First drafts for customers. Check prices, promises and local law yourself.",
		routes: ["/client-proposal-generator", "/payment-reminder-generator", "/refund-policy-generator", "/review-reply-generator", "/google-business-profile-description-generator", "/product-description-generator", "/restaurant-menu-description-generator", "/business-name-generator", "/slogan-generator", "/logo-generator"],
	},
	{
		heading: "Social profiles",
		blurb: "Short texts that fit the limit of the network.",
		routes: ["/bio-generator", "/instagram-caption-generator", "/hashtag-generator", "/fancy-text-generator"],
	},
	{
		heading: "Pictures and colors",
		blurb: "Draw, combine or describe.",
		routes: ["/ai-image-generator", "/meme-generator", "/avatar-generator", "/pixel-art-maker", "/ascii-art-generator", "/color-palette-generator"],
	},
	{
		heading: "For fun",
		blurb: "Not to be taken seriously.",
		routes: ["/story-idea-generator", "/poetry-generator", "/excuse-generator", "/fake-chat-generator", "/love-calculator"],
	},
];

export default function GeneratorsHub() {
	const tools = getAllToolsByCategory("generators");

	return (
		<>
			<CollectionPageJsonLd groupKey="generators" name="Generators" description={DESCRIPTION} />
			<HubPage
				title="Generators — Letters, Bios, Names and Pictures"
				description="Give a few details and get a draft to finish: a letter, a receipt, a caption, a name list or a picture."
				route="/generators"
				tools={tools}
				groups={groupHubTools(tools, GROUPS, "More generators")}
				badge="Generators"
				includeSiteSchema={false}
				includeItemList={false}
				inLayoutMain
			>
				<HubProse title="Templates, not a chatbot">
					<HubParagraph>
						The text generators put your words into sentences that were written before. That makes them quick and private,
						and it means that two people with the same details can get the same text. Change at least the opening and add one
						thing only you know.
					</HubParagraph>
					<HubParagraph>
						The AI Image Generator is the exception. It sends your description to an outside service, Pollinations, so leave
						out names and other private details.
					</HubParagraph>
				</HubProse>
				<HubProse title="Letters that have consequences">
					<HubParagraph>
						A resignation, a refund policy or a rent receipt can bind you. Compare the dates and amounts with your contract,
						and ask somebody who knows the law where you live before you publish a policy.
					</HubParagraph>
				</HubProse>
			</HubPage>
		</>
	);
}
