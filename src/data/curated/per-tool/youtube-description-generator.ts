import type { ManualToolContent } from "../../tool-manual-content";

// 5,000 characters, no < or >: support.google.com/youtube/answer/57407. Chapters: answer/9884579. Hashtags: answer/6390658.
// Clickable links, advanced features and Shorts: answer/13748639.
export const content: ManualToolContent = {
	whatItIs: `Fill in the parts of a YouTube description, and the page puts them in order, checks your chapters against YouTube's rules and counts the characters. It holds only what you typed. It does not invent a summary or timestamps, since it has not seen your video.

## The parts, in the order viewers need them

- First lines: what the video gives, in one or two sentences. This is all a viewer sees before opening the description.
- Chapters
- Links, with a word before each one that says where it leads
- One sentence about the channel
- Credits for music, footage and people
- Hashtags

An empty box leaves no trace, no lonely heading and no gap. The example on the page, a video about a leaking tap with five chapters and two links, comes to 475 of the 5,000 characters YouTube allows. That is a normal length. A description does not get better by being full.

## Chapters that really appear

YouTube turns a list of times into chapters only when it follows four rules. The first time is 0:00, there are at least three, they are in order, and none is shorter than 10 seconds. If one line breaks a rule, no chapters appear at all, and YouTube does not say why.

The page names the fault. For a list that starts at 0:10 with the next chapter at 0:15, it says that the first chapter has to start at 0:00 and that the one at 0:10 is too short. Write each chapter as the time, a space and a title, for example "3:10 Finding the washer size". Titles that name a thing help more than "Part 3", because they are also shown on the seek bar.

## Links

An address needs https:// to become clickable. "www.example.com" stays plain text, and the page points it out. Your channel also needs access to YouTube's advanced features for outside links, which means a verified identity or some history. In the description of a Short, links are never clickable.

If you earn from a link, say so. The check box adds a sentence for that. The rules in many countries, and those of most partner programs, ask for a clear statement near the links.

## Hashtags

YouTube shows up to three from the description next to the title. With more than 60 it ignores every one of them. Three that name the subject are plenty. Lists of search words under the text do not help and count as spam under YouTube's rules.

## Use it again

Save the text as a file, or keep the parts that never change, credits, channel and links, and write only the first lines and the chapters for the next video. YouTube Studio can also store such a part under upload defaults.`,
	features: [
		"Puts six parts in a sensible order and leaves out empty ones",
		"Checks chapters for all four of YouTube's rules",
		"Points out addresses that will not be clickable",
		"Optional sentence about affiliate links",
		"Warns above 5,000 characters, above 60 hashtags and about < or >",
		"The result can be edited before you copy or save it",
	],
	howToUse: {
		name: "How to write a YouTube description",
		steps: [
			{ name: "Clear the form", text: "Remove the example, then write the First lines." },
			{ name: "Add Chapters, one on each line", text: "Time first, then the title. A message under the box says if a rule is broken." },
			{ name: "Fill in links, credits and hashtags", text: "Leave a box empty when you do not need that part." },
			{ name: "Copy or Save .txt", text: "Change the text in the result box if you like, then paste it in YouTube Studio." },
		],
	},
	faqs: [
		{ question: "How long can a YouTube description be?", answer: "5,000 characters. Viewers see only the first lines until they open it." },
		{ question: "Why do my chapters not show?", answer: "Usually the list does not start at 0:00, has fewer than three entries, or one part is shorter than 10 seconds. A strike on the channel also switches chapters off." },
		{ question: "Does this write the description for me?", answer: "No. It arranges and checks what you enter. Only you know what happens in the video." },
		{ question: "Why are my links not clickable?", answer: "The address has no https://, it is the description of a Short, or the channel has no access to advanced features yet." },
		{ question: "Do keywords in the description help?", answer: "Natural sentences that name the subject help people and search. Long lists of tags in the description break YouTube's spam rules." },
	],
	seoDescription: "Build a YouTube description from your summary, chapters, links and credits. Checks the chapter rules, clickable links and 5,000 characters.",
};
