import type { ManualToolContent } from "../../tool-manual-content";

// UK rules: gov.uk/limited-company-formation/choose-company-name
export const content: ManualToolContent = {
	whatItIs: `Type the word for what you sell, say what kind of business it is, and you get about two dozen name ideas in four styles. Add your own name or your town and two more groups appear. The names come from word lists and a few building rules. There is no AI and no list of names that somebody else has been given.

## The styles, with coffee as the word

- Says what you do: Coffee Table, Golden Coffee, The Coffee Pantry. Customers understand it at once, and it is hard to protect because rivals sell the same thing.
- Your word and an image: Coffee & Willow, Garden Coffee. The picture word is what people remember.
- Two words written as one: Coffeegarden. Shorter as a web address.
- Coined from your word: Coffista, Coffery. The closing vowels go and an ending is added. Most are odd, one in ten may be worth a second look.
- With your name: Priya's Coffee. Personal, and harder to sell later without you.
- With your place: Coffee of Pune. Good for a single shop, narrow if you move.

Show other names keeps your entries and picks other words from the lists. Feel changes those lists: Warm brings words such as Lantern and Willow, Formal brings Crest and Summit.

## Getting to three names

Press a name to put it on the shortlist, where it stays while the ideas change. After five minutes take the list and do three things. Say each name on the phone to a friend and ask for the spelling. Read it as one word in small letters, because two harmless words can form a third. Then imagine it on the cheapest sign you will ever order: 20 letters cost more and read worse than 10, which is why Longest name is there.

## What this page cannot know

It does not check whether a name is free. Before you print anything, look in three places:

- The company register of your country. In the UK, for example, a new company cannot have the same name as a registered one, and words such as UK do not count as a difference.
- The trade mark register, for the goods or services that you offer. A name can be free as a company and still belong to a brand.
- The web address and the social media names.

A plain web search for the name together with your town is the fourth, and it finds the small shop that is in no register.

## If nothing fits

Change the main word before you press the button again. A bakery that gets nowhere with bread may do better with crust, oven or morning. Words for the result often work better than words for the product: sleep instead of mattress.`,
	features: [
		"Four to six groups, so you see how each name was built",
		"Word lists for six kinds of business and four moods",
		"Limit of 10, 15 or 20 letters",
		"Skips triple letters and repeated words",
		"Shortlist that survives a new round, with one button to copy it",
		"Your own name and town used only when you enter them",
	],
	howToUse: {
		name: "How to find a business name",
		steps: [
			{ name: "Enter the Main word", text: "One or two words for what you sell or do." },
			{ name: "Choose Kind of business and Feel", text: "They decide which words are combined with yours." },
			{ name: "Press names you like", text: "They move to Your shortlist. Show other names brings new ones." },
			{ name: "Check the shortlist", text: "Copy it and search the company, trade mark and domain registers." },
		],
	},
	faqs: [
		{ question: "Are these names available?", answer: "Unknown. The page puts words together and asks no register, so treat each one as an idea to check." },
		{ question: "Can I use a name from here for free?", answer: "Yes, as far as this page is concerned. Somebody else may already have rights in it, which only the registers can tell you." },
		{ question: "Should the name say what I sell?", answer: "It helps a local shop that people find by walking past. A company that may add other products later is freer with an invented or picture name." },
		{ question: "How long should a business name be?", answer: "There is no rule, but up to about 15 letters fits on a sign, an app icon label and an email address without trouble." },
		{ question: "Does it work with words that are not English?", answer: "Yes for most groups: your word is used as typed. Coined names need a word of at least four Latin letters." },
		{ question: "Do I need Ltd or Pvt Ltd in the name?", answer: "For a registered company the law of your country decides, and it is added to the legal name. On the sign you can normally use the short form." },
	],
	seoDescription: "Get business name ideas from the word for what you sell, in four to six styles, with a letter limit and a shortlist. Built from word lists, no AI claims.",
};
