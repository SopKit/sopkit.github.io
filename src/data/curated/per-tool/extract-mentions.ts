import type { ManualToolContent } from "../../tool-manual-content";

// Behaviour checked in tests/unit/text-lines-engine.test.ts.
export const content: ManualToolContent = {
	whatItIs: `This tool pulls the @names out of comments, posts or credits and gives you a clean list, each name once. Email addresses are left out, although they have an @ in them too.

## Names are not the same on every network

The hard part is deciding where a name ends. "Photos by @asha.rao." has two full stops: the first belongs to the name, the second ends the sentence. This tool keeps full stops and hyphens that have a letter or digit on both sides and drops those at the end, so the result is @asha.rao.

- Instagram names can contain full stops.
- A Bluesky handle is a domain name, such as @asha.example.com, and may have hyphens.
- Mastodon addresses have a second part, as in @asha@photos.example. Both parts are kept together.
- X names have only letters, digits and underscores. If all your text comes from X, turn off Allow dots and hyphens inside names; then "@asha.thanks", typed without a space after the full stop, gives @asha.

## Example

The sample has three lines with @asha.rao, @lens_club, @Asha.Rao, an email address and @asha@photos.example. The result has three names: @asha.rao, @lens_club and @asha@photos.example. The note says three different mentions, four in total, because the capitalised one was merged with the first. The address hello@example.com is not there.

With the dot setting off, the same text gives only @asha and @lens_club, which shows why the default suits mixed sources.

## Jobs it is good at

- Giveaway entries: paste the comments and count how often each person was tagged with the setting With counts, most used first.
- Credits: collect every photographer or partner named in a month of captions.
- Replies: turn a long thread into a list of people to thank, separated by spaces.

If each entry must count once per person who commented, this is not enough. It sees who was tagged, not who wrote the comment.

## Things it cannot know

It does not check that an account exists. In programming text it will also pick up @media, @types and @Override, because they are written like names. A link such as tiktok.com/@name does count, which is handy when people paste profile links instead of tags.`,
	features: [
		"Lists every @name once, with the first spelling found",
		"Keeps full stops and hyphens inside a name, not at its end",
		"Keeps Mastodon addresses with their server",
		"Leaves out email addresses",
		"Counts how often each name was mentioned",
		"Output one per line, with spaces, with commas or with counts",
	],
	howToUse: {
		name: "How to get a list of mentions",
		steps: [
			{ name: "Copy the comments", text: "Select them on the page or in an export and paste them into the box." },
			{ name: "Match the network", text: "Leave Allow dots and hyphens inside names on, unless the text is only from X." },
			{ name: "Extract and copy", text: "Pick an Output, press Extract mentions and copy the names." },
		],
	},
	faqs: [
		{ question: "Will it collect email addresses too?", answer: "No. An @ with a letter or digit directly in front of it is taken as part of an email address. Use the email extractor to collect those." },
		{ question: "Can it read the comments of a post from its link?", answer: "No. It works on text you paste and does not open social networks." },
		{ question: "Can I use it to pick a giveaway winner?", answer: "It gives you the list of tagged names. Paste that list into a random picker for the draw." },
		{ question: "Why is there an @types or @media in my list?", answer: "Code uses the same sign. The tool cannot tell a package or a style rule from a person, so delete those lines by hand." },
		{ question: "Are @Name and @name the same person?", answer: "On the common networks, yes, and they are merged. Turn off Treat @Name and @name as one if you need the exact spelling." },
	],
	seoDescription: "Get every @mention from comments or captions as a clean list with counts. Keeps names such as @asha.rao whole and leaves out email addresses.",
};
